import prisma from "../config/prisma.js";
import crypto from "node:crypto";

// Create a new loan
export const createLoan = async (loanData) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Create loan with a temporary unique loan number
    const loan = await tx.loan.create({
      data: {
        ...loanData,
        loanNo: `TEMP-${crypto.randomUUID()}`,
      },
    });

    // 2. Generate final loan number using the database ID
    const loanNo = `LN-${String(loan.id).padStart(6, "0")}`;

    // 3. Update loan with the final loan number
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

// Get all loans created by a particular staff member
export const getLoansByStaffId = async (staffId) => {
  return await prisma.loan.findMany({
    where: {
      createdById: staffId,
    },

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
    },

    orderBy: {
      createdAt: "desc",
    },
  });
};
