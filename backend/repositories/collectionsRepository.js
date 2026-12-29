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
  search = "",
  status = "ALL",
) => {
  const skip = (page - 1) * limit;

  // Base conditions: all active loans for this staff member and day.
  const baseWhere = {
    status: "ACTIVE",
    createdById: staffId,
    customer: {
      collectionDay: day,
      isDeleted: false,
    },
  };

  // Apply search and status filters separately.
  const filteredWhere = {
    ...baseWhere,
  };

  // Search by customer name, phone, serial number, or loan number.
  if (search) {
    filteredWhere.AND = [
      {
        OR: [
          {
            customer: {
              name: {
                contains: search,
              },
            },
          },
          {
            customer: {
              phone: {
                contains: search,
              },
            },
          },
          {
            customer: {
              serialNo: {
                contains: search,
              },
            },
          },
          {
            loanNo: {
              contains: search,
            },
          },
        ],
      },
    ];
  }

  // Apply overlapping instalment status filters.

  // Get today's date in Indian Standard Time.
  const todayInIndia = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  // Convert today's date into a UTC date-only value.
  // This matches the date-only storage convention used for instalment dates.
  const today = new Date(`${todayInIndia}T00:00:00.000Z`);

  // Apply instalment status filters.
  if (status === "PAID" || status === "PREPAID") {
    filteredWhere.installments = {
      some: {
        status,
      },
    };
  } else if (status === "UNPAID") {
    filteredWhere.installments = {
      some: {
        status: "PENDING",
        dueDate: {
          lte: today,
        },
      },
    };
  }

  const [loans, totalRecords, summaryLoans, allTotalRecords] =
    await prisma.$transaction([
      // 1. Fetch filtered and paginated collection records.
      prisma.loan.findMany({
        where: filteredWhere,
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

          // Fetch all instalment statuses for display and payment calculations.
          installments: {
            select: {
              id: true,
              installmentNo: true,
              dueDate: true,
              amountDue: true,
              lateFee: true,
              status: true,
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

      // 2. Count filtered records for pagination.
      prisma.loan.count({
        where: filteredWhere,
      }),

      // 3. Fetch all day records for unfiltered summary calculations.
      prisma.loan.findMany({
        where: baseWhere,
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

      // 4. Count all records for the selected collection day.
      prisma.loan.count({
        where: baseWhere,
      }),
    ]);

  return {
    loans,
    totalRecords,
    summaryLoans,
    allTotalRecords,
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
