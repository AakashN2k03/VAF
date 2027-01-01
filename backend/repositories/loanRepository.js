import prisma from "../config/prisma.js";
import crypto from "node:crypto";

// Create a new loan
export const createLoan = async (loanData) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Create the loan
    const loan = await tx.loan.create({
      data: {
        ...loanData,
        loanNo: `TEMP-${crypto.randomUUID()}`,
      },
    });

    // 2. Calculate instalment amounts in paise
    const totalPrincipalInPaise = Math.round(
      Number(loan.principalAmount) * 100,
    );

    const weeklyAmountInPaise = Math.floor(
      totalPrincipalInPaise / loan.durationWeeks,
    );

    // 3. Generate weekly instalments
    const installments = Array.from(
      { length: loan.durationWeeks },
      (_, index) => {
        const dueDate = new Date(loan.startDate);

        dueDate.setUTCDate(dueDate.getUTCDate() + index * 7);

        // Adjust the final instalment for any rounding difference
        const amountInPaise =
          index === loan.durationWeeks - 1
            ? totalPrincipalInPaise -
              weeklyAmountInPaise * (loan.durationWeeks - 1)
            : weeklyAmountInPaise;

        return {
          installmentNo: index + 1,
          dueDate,
          amountDue: amountInPaise / 100,
          lateFee: 0,
          status: "PENDING",
          loanId: loan.id,
        };
      },
    );

    // 4. Save all instalments
    await tx.loanInstallment.createMany({
      data: installments,
    });

    // 5. Generate final loan number
    const loanNo = `LN-${String(loan.id).padStart(6, "0")}`;

    return await tx.loan.update({
      where: {
        id: loan.id,
      },
      data: {
        loanNo,
      },
      include: {
        customer: {
          select: {
            id: true,
            serialNo: true,
            name: true,
            phone: true,
          },
        },
        installments: {
          orderBy: {
            installmentNo: "asc",
          },
        },
      },
    });
  });
};

// Find customer by ID
export const findCustomerById = async (customerId) => {
  return await prisma.customer.findUnique({
    where: {
      id: customerId,
    },
    select: {
      id: true,
      serialNo: true,
      name: true,
      phone: true,
      collectionDay: true,
      createdById: true,
      isDeleted: true,
    },
  });
};

// Find active loan belonging to a customer
export const findActiveLoanByCustomerId = async (customerId) => {
  return await prisma.loan.findFirst({
    where: {
      customerId,
      status: "ACTIVE",
    },
    select: {
      id: true,
      loanNo: true,
      status: true,
    },
  });
};

// Get loans created by a particular staff member
export const getLoansByStaffId = async (
  staffId,
  page = 1,
  limit = 10,
  search = "",
  status = "ALL",
) => {
  const skip = (page - 1) * limit;

  const where = {
    createdById: staffId,
  };

  // Search filter
  if (search.trim()) {
    where.OR = [
      {
        loanNo: {
          contains: search.trim(),
        },
      },
      {
        customer: {
          name: {
            contains: search.trim(),
          },
        },
      },
      {
        customer: {
          serialNo: {
            contains: search.trim(),
          },
        },
      },
    ];
  }

  // Status filter
  if (status !== "ALL") {
    where.status = status;
  }

  // Fetch paginated loans, count, and overall summary
  const [loans, totalRecords, allLoans] = await Promise.all([
    prisma.loan.findMany({
      where,
      skip,
      take: limit,
      include: {
        customer: {
          select: {
            id: true,
            serialNo: true,
            name: true,
            phone: true,
            collectionDay: true,
          },
        },

        // Fetch principal paid separately from fees and charges
        payments: {
          select: {
            installmentAmountPaid: true,
            lateFeePaid: true,
            onlineCharge: true,
          },
        },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),

    prisma.loan.count({
      where,
    }),

    // Fetch all loans for overall summary
    prisma.loan.findMany({
      where: {
        createdById: staffId,
      },
      select: {
        status: true,
        principalAmount: true,
        payments: {
          select: {
            installmentAmountPaid: true,
            lateFeePaid: true,
            onlineCharge: true,
          },
        },
      },
    }),
  ]);

  // Calculate paid and pending principal for each loan
  const loansWithPaymentSummary = loans.map((loan) => {
    const paidAmount = loan.payments.reduce(
      (sum, payment) => sum + Number(payment.installmentAmountPaid),
      0,
    );

    const pendingAmount =
      loan.status === "ACTIVE"
        ? Math.max(0, Number(loan.principalAmount) - paidAmount)
        : 0;

    return {
      ...loan,
      paidAmount: Number(paidAmount.toFixed(2)),
      pendingAmount: Number(pendingAmount.toFixed(2)),
    };
  });

  // Calculate overall summary
  const summary = {
    totalLoans: allLoans.length,

    activeLoans: allLoans.filter((loan) => loan.status === "ACTIVE").length,

    completedLoans: allLoans.filter((loan) => loan.status === "COMPLETED")
      .length,

    totalPending: allLoans
      .filter((loan) => loan.status === "ACTIVE")
      .reduce((total, loan) => {
        const paid = loan.payments.reduce(
          (sum, payment) => sum + Number(payment.installmentAmountPaid),
          0,
        );

        const pending = Math.max(0, Number(loan.principalAmount) - paid);

        return total + pending;
      }, 0),
  };

  return {
    loans: loansWithPaymentSummary,

    pagination: {
      totalRecords,
      currentPage: page,
      pageSize: limit,
      totalPages: Math.ceil(totalRecords / limit),
    },

    summary: {
      ...summary,
      totalPending: Number(summary.totalPending.toFixed(2)),
    },
  };
};

// Stop an active loan and waive its remaining principal.
export const stopLoan = async (loanId, reason, staffId) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Lock the loan row to prevent concurrent operations.
    const lockedLoan = await tx.$queryRaw`
      SELECT id
      FROM Loan
      WHERE id = ${loanId}
      FOR UPDATE
    `;

    if (lockedLoan.length === 0) {
      throw new Error("Loan not found");
    }

    // 2. Fetch the loan and its payment history.
    const loan = await tx.loan.findUnique({
      where: {
        id: loanId,
      },
      include: {
        payments: {
          select: {
            installmentAmountPaid: true,
          },
        },
      },
    });

    if (!loan) {
      throw new Error("Loan not found");
    }

    // 3. Only active loans can be stopped.
    if (loan.status !== "ACTIVE") {
      throw new Error("Only active loans can be stopped");
    }

    // 4. Calculate principal already paid.
    const principalPaidPaise = loan.payments.reduce(
      (total, payment) =>
        total + Math.round(Number(payment.installmentAmountPaid) * 100),
      0,
    );

    // 5. Calculate remaining principal to waive.
    const totalPrincipalPaise = Math.round(Number(loan.principalAmount) * 100);

    const waivedAmountPaise = Math.max(
      0,
      totalPrincipalPaise - principalPaidPaise,
    );

    const waivedAmount = Number((waivedAmountPaise / 100).toFixed(2));

    // 6. Update loan cancellation details.
    return await tx.loan.update({
      where: {
        id: loanId,
      },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancellationReason: reason.trim(),
        cancelledById: staffId,
        waivedAmount,
      },
      include: {
        customer: {
          select: {
            id: true,
            serialNo: true,
            name: true,
            phone: true,
          },
        },
      },
    });
  });
};
