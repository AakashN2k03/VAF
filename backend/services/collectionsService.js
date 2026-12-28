import {
  getCollectionsByStaffAndDay,
  createCollectionPayment,
} from "../repositories/collectionsRepository.js";

// Get collections for a particular staff member and collection day

export const getCollections = async (staffId, day, page = 1, limit = 10) => {
  const validDays = ["MONDAY", "WEDNESDAY"];

  if (!validDays.includes(day)) {
    throw new Error("Invalid collection day");
  }

  const result = await getCollectionsByStaffAndDay(staffId, day, page, limit);

  // Calculate current page collection records
  const collections = result.loans.map((loan) => {
    const totalPaid = loan.payments.reduce(
      (total, payment) => total + Number(payment.amountPaid),
      0,
    );

    const remainingBalance =
      Number(loan.weeklyAmount) * loan.durationWeeks - totalPaid;

    return {
      loanId: loan.id,
      loanNo: loan.loanNo,
      customer: loan.customer,
      weeklyAmount: Number(loan.weeklyAmount),
      durationWeeks: loan.durationWeeks,
      startDate: loan.startDate,
      endDate: loan.endDate,
      totalPaid: Number(totalPaid.toFixed(2)),
      remainingBalance: Number(remainingBalance.toFixed(2)),
    };
  });

  // Calculate summary across ALL collection records
  const totalCollected = result.summaryLoans.reduce((total, loan) => {
    const loanPaid = loan.payments.reduce(
      (sum, payment) => sum + Number(payment.amountPaid),
      0,
    );

    return total + loanPaid;
  }, 0);

  const totalPending = result.summaryLoans.reduce((total, loan) => {
    const loanPaid = loan.payments.reduce(
      (sum, payment) => sum + Number(payment.amountPaid),
      0,
    );

    const remaining = Number(loan.weeklyAmount) * loan.durationWeeks - loanPaid;

    return total + Math.max(0, remaining);
  }, 0);

  return {
    collections,

    pagination: {
      totalRecords: result.totalRecords,
      currentPage: result.currentPage,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
    },

    summary: {
      totalCustomers: result.totalRecords,
      collectedAmount: Number(totalCollected.toFixed(2)),
      pendingAmount: Number(totalPending.toFixed(2)),
    },
  };
};

// Record a payment for a loan
export const recordCollectionPayment = async (loanId, paymentData, staffId) => {
  // Validate loan ID
  const parsedLoanId = Number(loanId);

  if (!Number.isInteger(parsedLoanId) || parsedLoanId <= 0) {
    throw new Error("Invalid loan ID");
  }

  // Validate payment amount
  const amountPaid = Number(paymentData.amountPaid);

  if (
    paymentData.amountPaid === undefined ||
    paymentData.amountPaid === null ||
    paymentData.amountPaid === "" ||
    !Number.isFinite(amountPaid) ||
    amountPaid <= 0
  ) {
    throw new Error("Enter a valid payment amount");
  }

  // Validate payment mode
  const validModes = ["CASH", "GPAY"];

  if (!validModes.includes(paymentData.paymentMode)) {
    throw new Error("Invalid payment mode");
  }

  // Validate payment date
  if (
    !paymentData.paymentDate ||
    Number.isNaN(Date.parse(paymentData.paymentDate))
  ) {
    throw new Error("Enter a valid payment date");
  }

  return await createCollectionPayment(
    parsedLoanId,
    {
      amountPaid,
      paymentMode: paymentData.paymentMode,
      paymentDate: paymentData.paymentDate,
    },
    staffId,
  );
};
