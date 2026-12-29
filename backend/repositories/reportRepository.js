import prisma from "../config/prisma.js";

// The reports cover every staff member, so nothing here is filtered by createdById.

const guarantorSelect = {
  select: { name: true, phone: true, relation: true },
  orderBy: { id: "asc" },
  take: 1,
};

const loanSelect = {
  id: true,
  loanNo: true,
  status: true,
  principalAmount: true,
  upfrontInterestAmount: true,
  disbursedAmount: true,
  weeklyAmount: true,
  durationWeeks: true,
  startDate: true,
  endDate: true,
  createdAt: true,
  createdBy: { select: { name: true } },
  customer: {
    select: {
      id: true,
      serialNo: true,
      name: true,
      phone: true,
      collectionDay: true,
      isDeleted: true,
      guarantees: guarantorSelect,
    },
  },
  // Actual saved instalments and their allocations drive all weekly calculations.
  installments: {
    select: {
      id: true,
      installmentNo: true,
      dueDate: true,
      amountDue: true,
      lateFee: true,
      status: true,
      allocations: {
        select: {
          installmentAmountApplied: true,
          lateFeeApplied: true,
          payment: {
            select: {
              paymentDate: true,
              id: true,
            },
          },
        },
        orderBy: [{ payment: { id: "asc" } }, { id: "asc" }],
      },
    },
    orderBy: { installmentNo: "asc" },
  },
  payments: {
    select: {
      id: true,
      amountPaid: true,
      installmentAmountPaid: true,
      lateFeePaid: true,
      onlineCharge: true,
      paymentDate: true,
      paymentMode: true,
      collectedBy: { select: { name: true } },
      allocations: {
        select: {
          installmentAmountApplied: true,
          lateFeeApplied: true,
          installment: { select: { installmentNo: true } },
        },
      },
    },
    // Payment ID is auto-incremented and preserves the order payments were recorded.
    orderBy: [{ id: "asc" }],
  },
};

// Loans with their customer, guarantor, saved instalments, allocations and payments.
export const getLoansForReports = async (where = {}) => {
  return await prisma.loan.findMany({
    where,
    select: loanSelect,
    orderBy: [{ startDate: "asc" }, { id: "asc" }],
  });
};

// Customers who are not deleted, with their first loan (if they have one).
export const getCustomersForReports = async () => {
  return await prisma.customer.findMany({
    where: { isDeleted: false },
    select: {
      serialNo: true,
      name: true,
      phone: true,
      collectionDay: true,
      createdAt: true,
      createdBy: { select: { name: true } },
      guarantees: guarantorSelect,
      loans: {
        where: { status: { not: "CANCELLED" } },
        select: {
          loanNo: true,
          principalAmount: true,
          disbursedAmount: true,
          startDate: true,
        },
        orderBy: { id: "asc" },
        take: 1,
      },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
};

// Names for the customer dropdown.
export const getCustomerOptions = async () => {
  return await prisma.customer.findMany({
    where: { isDeleted: false },
    select: { id: true, serialNo: true, name: true },
    orderBy: { name: "asc" },
  });
};

export const getCustomerById = async (id) => {
  return await prisma.customer.findFirst({
    where: { id, isDeleted: false },
    select: {
      serialNo: true,
      name: true,
      phone: true,
      alternatePhone: true,
      address: true,
      collectionDay: true,
      createdAt: true,
      guarantees: guarantorSelect,
    },
  });
};
