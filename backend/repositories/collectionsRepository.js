import prisma from "../config/prisma.js";

// Get collection records for a particular staff member and collection day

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
    // 1. Fetch current page records
    prisma.loan.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        loanNo: true,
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
        payments: {
          select: {
            amountPaid: true,
            paymentDate: true,
          },
          orderBy: {
            paymentDate: "asc",
          },
        },
      },
      orderBy: [{ startDate: "asc" }, { id: "asc" }],
    }),

    // 2. Count all matching records
    prisma.loan.count({ where }),

    // 3. Fetch payment information for summary cards
    prisma.loan.findMany({
      where,
      select: {
        weeklyAmount: true,
        durationWeeks: true,
        payments: {
          select: {
            amountPaid: true,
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

// Record a payment for a loan
export const createCollectionPayment = async (loanId, paymentData, staffId) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Find the loan and its existing payments
    const loan = await tx.loan.findUnique({
      where: {
        id: loanId,
        createdById: staffId,
      },
      include: {
        payments: {
          select: {
            amountPaid: true,
          },
        },
      },
    });

    // 2. Check whether the loan exists
    if (!loan) {
      throw new Error("Loan not found");
    }

    // 3. Check whether the loan is active
    if (loan.status !== "ACTIVE") {
      throw new Error("Cannot record payment for an inactive loan");
    }

    // 4. Calculate total amount already paid
    const totalPaid = loan.payments.reduce(
      (total, payment) => total + Number(payment.amountPaid),
      0,
    );

    // 5. Calculate remaining balance
    const remainingBalance = Number(loan.principalAmount) - totalPaid;

    // 6. Validate payment amount
    const amountPaid = Number(paymentData.amountPaid);

    if (amountPaid <= 0) {
      throw new Error("Payment amount must be greater than zero");
    }

    if (amountPaid > remainingBalance) {
      throw new Error("Payment amount exceeds remaining balance");
    }

    // 7. Create payment record
    const payment = await tx.loanPayment.create({
      data: {
        amountPaid,
        paymentMode: paymentData.paymentMode,
        paymentDate: new Date(paymentData.paymentDate),
        loanId: loan.id,
        collectedById: staffId,
      },
    });

    // 8. Return the saved payment
    return payment;
  });
};
