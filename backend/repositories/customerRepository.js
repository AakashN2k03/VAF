import prisma from "../config/prisma.js";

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
