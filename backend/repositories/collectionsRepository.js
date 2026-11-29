import prisma from "../config/prisma.js";

// Get collection records for a particular staff member and collection day
export const getCollectionsByStaffAndDay = async (staffId, day) => {
  return await prisma.loan.findMany({
    where: {
      status: "ACTIVE",
      createdById: staffId,

      customer: {
        collectionDay: day,
        isDeleted: false,
      },
    },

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

    orderBy: {
      startDate: "asc",
    },
  });
};
