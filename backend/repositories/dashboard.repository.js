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

// ==========================================
// DASHBOARD KPIs
// ==========================================

export const getDashboardKpis = async () => {
  const todayRange = getTodayISTRange();

  // 1. Total amount collected today
  const collectedToday = await prisma.loanPayment.aggregate({
    where: {
      paymentDate: todayRange,
      loan: {
        customer: {
          isDeleted: false,
        },
      },
    },
    _sum: {
      amountPaid: true,
    },
  });

  // 2. Total amount disbursed today
  const disbursedToday = await prisma.loan.aggregate({
    where: {
      createdAt: todayRange,
      customer: {
        isDeleted: false,
      },
    },
    _sum: {
      disbursedAmount: true,
    },
  });

  // 3. Calculate total amount yet to collect.
  // Includes pending instalments due today or earlier.
  // Includes both Monday and Wednesday customers.
  // Applies a flat ₹200 late fee per pending instalment.

  const todayInIndia = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const today = new Date(`${todayInIndia}T00:00:00.000Z`);

  const pendingInstallments = await prisma.loanInstallment.findMany({
    where: {
      status: "PENDING",
      dueDate: {
        lte: today,
      },
      loan: {
        status: "ACTIVE",
        customer: {
          isDeleted: false,
        },
      },
    },
    select: {
      amountDue: true,
      lateFee: true,
    },
  });

  const yetToCollect = pendingInstallments.reduce((total, installment) => {
    const calculatedLateFee = new Prisma.Decimal(200);

    const applicableLateFee = installment.lateFee.greaterThan(calculatedLateFee)
      ? installment.lateFee
      : calculatedLateFee;

    return total.plus(installment.amountDue).plus(applicableLateFee);
  }, new Prisma.Decimal(0));

  // 4. Total active loans
  const activeLoanCount = await prisma.loan.count({
    where: {
      status: "ACTIVE",
      customer: {
        isDeleted: false,
      },
    },
  });

  return {
    totalCollectedToday:
      collectedToday._sum.amountPaid || new Prisma.Decimal(0),

    totalDisbursedToday:
      disbursedToday._sum.disbursedAmount || new Prisma.Decimal(0),

    yetToCollect,

    activeLoans: activeLoanCount,
  };
};

// ==========================================
// RECENT PAYMENTS
// ==========================================

export const getRecentPayments = async () => {
  const payments = await prisma.loanPayment.findMany({
    where: {
      loan: {
        customer: {
          isDeleted: false,
        },
      },
    },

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

// ==========================================
// PENDING CUSTOMER LOANS
// ==========================================

export const getPendingCustomerLoans = async ({
  type,
  today,
  nextCollectionDate,
  skip = 0,
  take = 10,
  search = "",
}) => {
  const searchTerm = search.trim();

  let dueDateCondition = {};

  if (type === "overdue") {
    dueDateCondition = {
      lt: today,
    };
  } else if (type === "upcoming") {
    const nextDay = new Date(
      nextCollectionDate.getTime() + 24 * 60 * 60 * 1000,
    );

    dueDateCondition = {
      gte: nextCollectionDate,
      lt: nextDay,
    };
  }

  const where = {
    status: "PENDING",

    dueDate: dueDateCondition,

    loan: {
      status: "ACTIVE",

      customer: {
        isDeleted: false,
      },
    },
  };

  if (searchTerm) {
    const searchConditions = [
      {
        loan: {
          loanNo: {
            contains: searchTerm,
          },
        },
      },
      {
        loan: {
          customer: {
            name: {
              contains: searchTerm,
            },
          },
        },
      },
    ];

    const customerId = Number(searchTerm);

    if (Number.isInteger(customerId) && customerId > 0) {
      searchConditions.push({
        loan: {
          customer: {
            id: customerId,
          },
        },
      });
    }

    where.AND = [
      {
        OR: searchConditions,
      },
    ];
  }

  const [installments, totalRecords] = await Promise.all([
    prisma.loanInstallment.findMany({
      where,

      select: {
        id: true,
        installmentNo: true,
        dueDate: true,
        amountDue: true,
        lateFee: true,

        loan: {
          select: {
            id: true,
            loanNo: true,

            customer: {
              select: {
                id: true,
                name: true,
                collectionDay: true,
              },
            },
          },
        },
      },

      orderBy: [
        {
          dueDate: "asc",
        },
        {
          id: "asc",
        },
      ],

      skip,
      take,
    }),

    prisma.loanInstallment.count({
      where,
    }),
  ]);

  return {
    installments,
    totalRecords,
  };
};

// ==========================================
// COLLECTION OVERVIEW - INSTALMENTS
// ==========================================

export const getCollectionOverviewData = async (weekStart, weekEnd) => {
  const installments = await prisma.loanInstallment.findMany({
    where: {
      dueDate: {
        gte: weekStart,
        lt: weekEnd,
      },

      loan: {
        status: "ACTIVE",
        customer: {
          isDeleted: false,
        },
      },
    },

    select: {
      id: true,
      installmentNo: true,
      dueDate: true,
      amountDue: true,
      status: true,

      loan: {
        select: {
          id: true,
          customer: {
            select: {
              id: true,
              collectionDay: true,
            },
          },
        },
      },

      allocations: {
        select: {
          installmentAmountApplied: true,
          lateFeeApplied: true,
          payment: {
            select: {
              paymentDate: true,
            },
          },
        },
      },
    },

    orderBy: [
      {
        dueDate: "asc",
      },
      {
        id: "asc",
      },
    ],
  });

  return installments;
};

// ==========================================
// COLLECTION OVERVIEW - LATE PAYMENTS
// ==========================================

export const getLatePaymentsReceivedData = async (weekStart, weekEnd) => {
  return await prisma.loanPayment.findMany({
    where: {
      paymentDate: {
        gte: weekStart,
        lt: weekEnd,
      },

      loan: {
        status: "ACTIVE",
        customer: {
          isDeleted: false,
        },
      },
    },

    select: {
      id: true,
      paymentDate: true,

      loan: {
        select: {
          customer: {
            select: {
              id: true,
            },
          },
        },
      },

      allocations: {
        select: {
          installmentAmountApplied: true,
          installment: {
            select: {
              dueDate: true,
            },
          },
        },
      },
    },

    orderBy: {
      paymentDate: "asc",
    },
  });
};

// ==========================================
// WEEKLY COLLECTION TRENDS
// ==========================================

export const getWeeklyCollectionTrendsData = async (startDate, endDate) => {
  const payments = await prisma.loanPayment.findMany({
    where: {
      paymentDate: {
        gte: startDate,
        lt: endDate,
      },

      loan: {
        customer: {
          isDeleted: false,
        },
      },
    },

    select: {
      id: true,
      paymentDate: true,

      allocations: {
        select: {
          installmentAmountApplied: true,
        },
      },
    },

    orderBy: {
      paymentDate: "asc",
    },
  });

  return payments;
};
