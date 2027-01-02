import prisma from "../config/prisma.js";

// Convert YYYY-MM-DD into the beginning of that date in IST
const getISTStartOfDay = (date) => {
  return new Date(`${date}T00:00:00.000+05:30`);
};

// Get payment transactions with server-side filtering and pagination
export const getAllPaymentHistory = async ({
  page = 1,
  limit = 10,
  search = "",
  paymentMode = "ALL",
  fromDate = "",
  toDate = "",
}) => {
  const skip = (page - 1) * limit;

  // Build payment filters
  const where = {};

  // Payment mode filter
  if (paymentMode !== "ALL") {
    where.paymentMode = paymentMode;
  }

  // Date range filter
  if (fromDate || toDate) {
    where.paymentDate = {};

    if (fromDate) {
      where.paymentDate.gte = getISTStartOfDay(fromDate);
    }

    if (toDate) {
      const endDate = getISTStartOfDay(toDate);

      // Make the upper boundary exclusive
      endDate.setUTCDate(endDate.getUTCDate() + 1);

      where.paymentDate.lt = endDate;
    }
  }

  // Search customer name, customer ID or loan number
  const searchText = search.trim();

  if (searchText) {
    const searchConditions = [
      {
        loan: {
          is: {
            loanNo: {
              contains: searchText,
            },
          },
        },
      },
      {
        loan: {
          is: {
            customer: {
              is: {
                name: {
                  contains: searchText,
                },
              },
            },
          },
        },
      },
    ];

    // Customer ID search only when input is numeric
    const customerId = Number(searchText);

    if (Number.isSafeInteger(customerId) && customerId > 0) {
      searchConditions.push({
        loan: {
          is: {
            customer: {
              is: {
                id: customerId,
              },
            },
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

  // Fetch filtered payments
  const payments = await prisma.loanPayment.findMany({
    where,
    skip,
    take: limit,
    orderBy: [{ paymentDate: "desc" }, { id: "desc" }],
    select: {
      id: true,
      amountPaid: true,
      installmentAmountPaid: true,
      lateFeePaid: true,
      onlineCharge: true,
      paymentDate: true,
      paymentMode: true,

      loan: {
        select: {
          loanNo: true,
          customer: {
            select: {
              id: true,
              name: true,
              serialNo: true,
            },
          },
        },
      },
    },
  });

  // Count filtered records for pagination
  const totalRecords = await prisma.loanPayment.count({
    where,
  });

  // Calculate global summary independently of filters
  const summary = await prisma.loanPayment.aggregate({
    _count: {
      _all: true,
    },
    _sum: {
      amountPaid: true,
      installmentAmountPaid: true,
      lateFeePaid: true,
      onlineCharge: true,
    },
  });

  return {
    payments,
    totalRecords,
    currentPage: page,
    pageSize: limit,
    totalPages: Math.ceil(totalRecords / limit),

    // All-time totals, unaffected by filters or pagination
    summary: {
      totalTransactions: summary._count._all || 0,

      // Total money received
      totalCollected: Number((summary._sum.amountPaid || 0).toString()),

      // Principal collected
      totalPrincipalCollected: Number(
        (summary._sum.installmentAmountPaid || 0).toString(),
      ),

      // Late fees collected
      totalLateFeesCollected: Number(
        (summary._sum.lateFeePaid || 0).toString(),
      ),

      // Online charges collected
      totalOnlineCharges: Number((summary._sum.onlineCharge || 0).toString()),
    },
  };
};
