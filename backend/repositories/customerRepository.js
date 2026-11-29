import prisma from "../config/prisma.js";

// Create customer along with guarantors
export const createCustomer = async (customerData, userId) => {
  // Separate guarantors from customer fields
  const { guarantees, ...customerFields } = customerData;

  return await prisma.customer.create({
    data: {
      ...customerFields,

      // Connect customer to the logged-in staff
      createdBy: {
        connect: {
          id: userId,
        },
      },

      // Create guarantors inside the same operation
      guarantees: {
        create: (guarantees || []).map((guarantor) => ({
          name: guarantor.name,
          phone: guarantor.phone,
          address: guarantor.address || null,
          relation: guarantor.relation || null,
        })),
      },
    },

    // Return customer along with created guarantors
    include: {
      guarantees: true,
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
