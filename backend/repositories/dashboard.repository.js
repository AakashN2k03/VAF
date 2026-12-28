import prisma from "../config/prisma.js";
import { Prisma } from "@prisma/client";

// Get the start and end of today in Indian Standard Time.
const getTodayISTRange = () => {
  const now = new Date();
  const IST_OFFSET = 5.5 * 60 * 60 * 1000;

  const istNow = new Date(now.getTime() + IST_OFFSET);

  const startOfDay = new Date(
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate(),
    ) - IST_OFFSET,
  );

  const startOfTomorrow = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

  return {
    gte: startOfDay,
    lt: startOfTomorrow,
  };
};

export const getDashboardKpis = async () => {
  const todayRange = getTodayISTRange();

  // 1. Total amount collected today
  const collectedToday = await prisma.loanPayment.aggregate({
    where: {
      paymentDate: todayRange,
    },
    _sum: {
      amountPaid: true,
    },
  });

  // 2. Total amount disbursed today
  const disbursedToday = await prisma.loan.aggregate({
    where: {
      createdAt: todayRange,
    },
    _sum: {
      disbursedAmount: true,
    },
  });

  // 3. Active loans with their payment history
  const activeLoans = await prisma.loan.findMany({
    where: {
      status: "ACTIVE",
    },
    select: {
      principalAmount: true,
      payments: {
        select: {
          amountPaid: true,
        },
      },
    },
  });

  // Calculate total outstanding amount
  const pendingCollections = activeLoans.reduce((total, loan) => {
    const totalPaid = loan.payments.reduce(
      (sum, payment) => sum.plus(payment.amountPaid),
      new Prisma.Decimal(0),
    );

    const outstanding = loan.principalAmount.minus(totalPaid);

    // Do not count negative outstanding balances
    return outstanding.greaterThan(0) ? total.plus(outstanding) : total;
  }, new Prisma.Decimal(0));

  // 4. Total active loans
  const activeLoanCount = await prisma.loan.count({
    where: {
      status: "ACTIVE",
    },
  });

  return {
    totalCollectedToday:
      collectedToday._sum.amountPaid || new Prisma.Decimal(0),
    totalDisbursedToday:
      disbursedToday._sum.disbursedAmount || new Prisma.Decimal(0),
    pendingCollections,
    activeLoans: activeLoanCount,
  };
};

// Get the latest 10 payment transactions
export const getRecentPayments = async () => {
  const payments = await prisma.loanPayment.findMany({
    take: 10,

    orderBy: {
      paymentDate: "desc",
    },

    select: {
      id: true,
      amountPaid: true,
      paymentDate: true,
      paymentMode: true,

      loan: {
        select: {
          loanNo: true,

          customer: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  return payments;
};

// Get active loans with customer and payment details
export const getPendingCustomerLoans = async () => {
  const loans = await prisma.loan.findMany({
    where: {
      status: "ACTIVE",
    },

    select: {
      id: true,
      loanNo: true,
      principalAmount: true,
      weeklyAmount: true,
      startDate: true,
      durationWeeks: true,

      customer: {
        select: {
          id: true,
          name: true,
          collectionDay: true,
        },
      },

      payments: {
        select: {
          id: true,
          amountPaid: true,
          paymentDate: true,
        },
        orderBy: {
          paymentDate: "asc",
        },
      },
    },

    orderBy: {
      startDate: "asc",
    },
  });

  return loans;
};

// Get loan schedules and payment histories for collection overview
export const getCollectionOverviewData = async () => {
  const loans = await prisma.loan.findMany({
    where: {
      status: "ACTIVE",
      customer: {
        isDeleted: false,
      },
    },
    select: {
      id: true,
      loanNo: true,
      principalAmount: true,
      weeklyAmount: true,
      durationWeeks: true,
      startDate: true,
      endDate: true,
      status: true,

      customer: {
        select: {
          id: true,
          name: true,
          collectionDay: true,
        },
      },

      payments: {
        select: {
          id: true,
          amountPaid: true,
          paymentDate: true,
        },

        orderBy: {
          paymentDate: "asc",
        },
      },
    },

    orderBy: {
      startDate: "asc",
    },
  });

  return loans;
};
