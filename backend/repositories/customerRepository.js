import prisma from "../config/prisma.js";

// Create customer
export const createCustomer = async (customerData, userId) => {
  return await prisma.customer.create({
    data: {
      ...customerData,
      createdBy: {
        connect: {
          id: userId,
        },
      },
    },
  });
};

// Get customers created by the logged-in staff member
export const getCustomersByStaffId = async (userId) => {
  return await prisma.customer.findMany({
    where: {
      createdById: userId,
    },

    select: {
      id: true,
      serialNo: true,
      name: true,
      phone: true,
      alternatePhone: true,
      aadharNumber: true,
      address: true,
      collectionDay: true,
      createdAt: true,
      updatedAt: true,

      // Guarantor details
      guarantees: {
        select: {
          id: true,
          name: true,
          phone: true,
          address: true,
          relation: true,
        },
      },

      // Current active loan
      loans: {
        where: {
          status: "ACTIVE",
        },
        select: {
          id: true,
          loanNo: true,
          principalAmount: true,
          durationWeeks: true,
          startDate: true,
          endDate: true,
          status: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
};
