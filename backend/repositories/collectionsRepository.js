import prisma from "../config/prisma.js";

const LATE_FEE_PER_INSTALLMENT = 20000; // ₹200 in paise
const GPAY_CHARGE = 5000; // ₹50 in paise

// Convert Prisma Decimal / number into integer paise.
const toPaise = (amount) => {
  return Math.round(Number(amount) * 100);
};

// Convert integer paise into a two-decimal monetary value.
const toAmount = (paise) => {
  return Number((paise / 100).toFixed(2));
};

// Convert a date into YYYY-MM-DD using UTC.
const getDateKey = (date) => {
  return new Date(date).toISOString().slice(0, 10);
};

// Calculate a one-time late fee for a missed instalment.
const calculateLateFee = (dueDate, paymentDate) => {
  const due = getDateKey(dueDate);

  return paymentDate > due ? LATE_FEE_PER_INSTALLMENT : 0;
};

// Get collection records for a particular staff member and collection day.
export const getCollectionsByStaffAndDay = async (
  staffId,
  day,
  page = 1,
  limit = 10,
) => {
  const skip = (page - 1) * limit;

  const where = {
    status: "ACTIVE",
    createdById: staffId,
    customer: {
      collectionDay: day,
      isDeleted: false,
    },
  };

  const [loans, totalRecords, summaryLoans] = await prisma.$transaction([
    // 1. Fetch current page records.
    prisma.loan.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        loanNo: true,
        principalAmount: true,
        weeklyAmount: true,
        durationWeeks: true,
        startDate: true,
        endDate: true,

        customer: {
          select: {
            id: true,
            serialNo: true,
            name: true,
            phone: true,
          },
        },

        // Fetch pending instalments for payment calculation.
        installments: {
          where: {
            status: "PENDING",
          },
          select: {
            id: true,
            installmentNo: true,
            dueDate: true,
            amountDue: true,
            lateFee: true,
          },
          orderBy: [{ dueDate: "asc" }, { installmentNo: "asc" }],
        },

        payments: {
          select: {
            amountPaid: true,
            installmentAmountPaid: true,
            lateFeePaid: true,
            onlineCharge: true,
            paymentDate: true,
          },
          orderBy: {
            paymentDate: "asc",
          },
        },
      },
      orderBy: [{ startDate: "asc" }, { id: "asc" }],
    }),

    // 2. Count all matching records.
    prisma.loan.count({ where }),

    // 3. Fetch payment information for summary calculations.
    prisma.loan.findMany({
      where,
      select: {
        principalAmount: true,
        weeklyAmount: true,
        durationWeeks: true,

        payments: {
          select: {
            amountPaid: true,
            installmentAmountPaid: true,
            lateFeePaid: true,
            onlineCharge: true,
          },
        },
      },
    }),
  ]);

  return {
    loans,
    totalRecords,
    summaryLoans,
    currentPage: page,
    pageSize: limit,
    totalPages: Math.ceil(totalRecords / limit),
  };
};

// Record a payment for a loan.
export const createCollectionPayment = async (loanId, paymentData, staffId) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Lock the loan row to prevent concurrent payments.
    const lockedLoan = await tx.$queryRaw`
      SELECT id
      FROM Loan
      WHERE id = ${loanId}
      AND createdById = ${staffId}
      FOR UPDATE
    `;

    if (lockedLoan.length === 0) {
      throw new Error("Loan not found");
    }

    // 2. Fetch the loan.
    const loan = await tx.loan.findFirst({
      where: {
        id: loanId,
        createdById: staffId,
      },
    });

    if (!loan) {
      throw new Error("Loan not found");
    }

    if (loan.status !== "ACTIVE") {
      throw new Error("Cannot record payment for an inactive loan");
    }

    // 3. Fetch pending instalments in FIFO order.
    const installments = await tx.loanInstallment.findMany({
      where: {
        loanId: loan.id,
        status: "PENDING",
      },
      orderBy: [{ dueDate: "asc" }, { installmentNo: "asc" }],
    });

    if (installments.length === 0) {
      throw new Error("No pending instalments available");
    }

    // 4. Validate payment amount.
    const amountPaidPaise = toPaise(paymentData.amountPaid);

    if (!Number.isSafeInteger(amountPaidPaise) || amountPaidPaise <= 0) {
      throw new Error("Invalid payment amount");
    }

    // 5. Validate payment mode.
    if (!["CASH", "GPAY"].includes(paymentData.paymentMode)) {
      throw new Error("Invalid payment mode");
    }

    // 6. Calculate transaction-level online charge.
    const onlineChargePaise =
      paymentData.paymentMode === "GPAY" ? GPAY_CHARGE : 0;

    // 7. Find an exact consecutive instalment combination.
    let selectedInstallments = [];
    let installmentAmountPaidPaise = 0;
    let lateFeePaidPaise = 0;
    let matched = false;

    for (const installment of installments) {
      const existingLateFeePaise = toPaise(installment.lateFee);

      const calculatedLateFeePaise = calculateLateFee(
        installment.dueDate,
        paymentData.paymentDate,
      );

      const applicableLateFeePaise = Math.max(
        existingLateFeePaise,
        calculatedLateFeePaise,
      );

      const nextPrincipalPaise =
        installmentAmountPaidPaise + toPaise(installment.amountDue);

      const nextLateFeePaise = lateFeePaidPaise + applicableLateFeePaise;

      const expectedAmountPaise =
        nextPrincipalPaise + nextLateFeePaise + onlineChargePaise;

      if (amountPaidPaise === expectedAmountPaise) {
        selectedInstallments.push({
          ...installment,
          applicableLateFeePaise,
        });

        installmentAmountPaidPaise = nextPrincipalPaise;
        lateFeePaidPaise = nextLateFeePaise;

        matched = true;
        break;
      }

      if (amountPaidPaise < expectedAmountPaise) {
        break;
      }

      selectedInstallments.push({
        ...installment,
        applicableLateFeePaise,
      });

      installmentAmountPaidPaise = nextPrincipalPaise;
      lateFeePaidPaise = nextLateFeePaise;
    }

    if (!matched) {
      throw new Error(
        "Payment amount must exactly match one or more complete consecutive instalments, including applicable late fees and online charge",
      );
    }

    // 8. Convert paise into monetary values.
    const installmentAmountPaid = toAmount(installmentAmountPaidPaise);

    const lateFeePaid = toAmount(lateFeePaidPaise);
    const onlineCharge = toAmount(onlineChargePaise);

    const totalAmountPaid = toAmount(
      installmentAmountPaidPaise + lateFeePaidPaise + onlineChargePaise,
    );

    // 9. Create payment record.
    const payment = await tx.loanPayment.create({
      data: {
        amountPaid: totalAmountPaid,
        installmentAmountPaid,
        lateFeePaid,
        onlineCharge,

        paymentMode: paymentData.paymentMode,
        paymentDate: new Date(`${paymentData.paymentDate}T00:00:00.000Z`),

        loanId: loan.id,
        collectedById: staffId,
      },
    });

    // 10. Allocate payment to selected instalments.
    for (const installment of selectedInstallments) {
      await tx.paymentAllocation.create({
        data: {
          installmentAmountApplied: installment.amountDue,
          lateFeeApplied: toAmount(installment.applicableLateFeePaise),
          paymentId: payment.id,
          installmentId: installment.id,
        },
      });

      const paymentDay = paymentData.paymentDate;
      const dueDay = getDateKey(installment.dueDate);

      await tx.loanInstallment.update({
        where: {
          id: installment.id,
        },
        data: {
          lateFee: toAmount(installment.applicableLateFeePaise),
          status: paymentDay < dueDay ? "PREPAID" : "PAID",
        },
      });
    }

    // 11. Check whether all instalments are settled.
    const pendingCount = await tx.loanInstallment.count({
      where: {
        loanId: loan.id,
        status: "PENDING",
      },
    });

    // 12. Update loan status.
    await tx.loan.update({
      where: {
        id: loan.id,
      },
      data: {
        status: pendingCount === 0 ? "COMPLETED" : "ACTIVE",
      },
    });

    // 13. Return saved payment with allocations.
    return await tx.loanPayment.findUnique({
      where: {
        id: payment.id,
      },
      include: {
        allocations: {
          include: {
            installment: true,
          },
        },
      },
    });
  });
};
