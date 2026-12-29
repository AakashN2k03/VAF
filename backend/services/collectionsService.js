import {
  getCollectionsByStaffAndDay,
  createCollectionPayment,
} from "../repositories/collectionsRepository.js";

// Convert monetary values into integer paise.
const toPaise = (amount) => {
  return Math.round(Number(amount) * 100);
};

// Convert integer paise into rupees.
const toAmount = (paise) => {
  return Number((paise / 100).toFixed(2));
};

// Get collection records and summary information.
export const getCollections = async (
  staffId,
  day,
  page = 1,
  limit = 10,
  search = "",
  status = "ALL",
) => {
  const validDays = ["MONDAY", "WEDNESDAY"];

  if (!validDays.includes(day)) {
    throw new Error("Invalid collection day");
  }

  const result = await getCollectionsByStaffAndDay(
    staffId,
    day,
    page,
    limit,
    search,
    status,
  );

  // Calculate principal already collected for a loan.
  const getPrincipalPaid = (payments) => {
    return payments.reduce(
      (total, payment) => total + toPaise(payment.installmentAmountPaid),
      0,
    );
  };

  // 1. Prepare collection records for the current page.
  const collections = result.loans.map((loan) => {
    const totalPaidPaise = getPrincipalPaid(loan.payments);

    const totalPrincipalPaise = toPaise(loan.principalAmount);

    const remainingBalancePaise = Math.max(
      0,
      totalPrincipalPaise - totalPaidPaise,
    );

    return {
      loanId: loan.id,
      loanNo: loan.loanNo,
      customer: loan.customer,
      weeklyAmount: Number(loan.weeklyAmount),
      durationWeeks: loan.durationWeeks,
      startDate: loan.startDate,
      endDate: loan.endDate,
      totalPaid: toAmount(totalPaidPaise),
      remainingBalance: toAmount(remainingBalancePaise),

      // All instalment statuses for frontend filtering.
      installmentStatuses: loan.installments.map(
        (installment) => installment.status,
      ),

      // Only pending instalments for the payment modal.
      pendingInstallments: loan.installments
        .filter((installment) => installment.status === "PENDING")
        .map((installment) => ({
          id: installment.id,
          installmentNo: installment.installmentNo,
          dueDate: installment.dueDate,
          amountDue: Number(installment.amountDue),
          lateFee: Number(installment.lateFee),
        })),
    };
  });

  // 2. Calculate total principal collected across all matching loans.
  // Includes all records, not just the current page.
  const totalCollectedPaise = result.summaryLoans.reduce((total, loan) => {
    return total + getPrincipalPaid(loan.payments);
  }, 0);

  // 3. Calculate total outstanding principal.
  const totalPendingPaise = result.summaryLoans.reduce((total, loan) => {
    const totalPrincipalPaise = toPaise(loan.principalAmount);

    const principalPaidPaise = getPrincipalPaid(loan.payments);

    const remainingPaise = Math.max(
      0,
      totalPrincipalPaise - principalPaidPaise,
    );

    return total + remainingPaise;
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
      totalCustomers: result.allTotalRecords,
      collectedAmount: toAmount(totalCollectedPaise),
      pendingAmount: toAmount(totalPendingPaise),
    },
  };
};

// Record a payment for a loan.
export const recordCollectionPayment = async (loanId, paymentData, staffId) => {
  const parsedLoanId = Number(loanId);

  if (!Number.isInteger(parsedLoanId) || parsedLoanId <= 0) {
    throw new Error("Invalid loan ID");
  }

  // 1. Validate payment amount.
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

  // 2. Ensure payment has at most two decimal places.
  const amountInPaise = Math.round(amountPaid * 100);

  if (
    !Number.isSafeInteger(amountInPaise) ||
    Math.abs(amountPaid * 100 - amountInPaise) > 0.000001
  ) {
    throw new Error("Payment amount can have at most two decimal places");
  }

  // 3. Validate payment mode.
  const validModes = ["CASH", "GPAY"];

  if (!validModes.includes(paymentData.paymentMode)) {
    throw new Error("Invalid payment mode");
  }

  // 4. Validate payment date format.
  const paymentDate = paymentData.paymentDate;

  if (
    typeof paymentDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)
  ) {
    throw new Error("Payment date must be in YYYY-MM-DD format");
  }

  // 5. Validate that the date actually exists.
  const [year, month, day] = paymentDate.split("-").map(Number);

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    throw new Error("Enter a valid payment date");
  }

  // 6. Get today's date using Indian Standard Time.
  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  // 7. Prevent future-dated payments.
  if (paymentDate > todayIST) {
    throw new Error("Future payment dates are not allowed");
  }

  // 8. Record payment through repository.
  return await createCollectionPayment(
    parsedLoanId,
    {
      amountPaid: toAmount(amountInPaise),
      paymentMode: paymentData.paymentMode,
      paymentDate,
    },
    staffId,
  );
};
