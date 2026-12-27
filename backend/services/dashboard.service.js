import {
  getDashboardKpis,
  getRecentPayments,
  getPendingCustomerLoans,
} from "../repositories/dashboard.repository.js";

// ==========================================
// DASHBOARD KPI
// ==========================================

export const fetchDashboardKpis = async () => {
  const kpis = await getDashboardKpis();

  return {
    totalCollectedToday: kpis.totalCollectedToday,
    totalDisbursedToday: kpis.totalDisbursedToday,
    pendingCollections: kpis.pendingCollections,
    activeLoans: kpis.activeLoans,
  };
};

// ==========================================
// RECENT PAYMENTS
// ==========================================

export const fetchRecentPayments = async () => {
  const payments = await getRecentPayments();

  return payments.map((payment) => ({
    id: payment.id,
    customerId: payment.loan.customer.id,
    customerName: payment.loan.customer.name,
    loanNo: payment.loan.loanNo,
    amountPaid: payment.amountPaid,
    paymentDate: payment.paymentDate,
    paymentMode: payment.paymentMode,
  }));
};

// ==========================================
// DATE HELPER FUNCTIONS
// ==========================================

// Convert a date into its IST calendar date
const getISTDateOnly = (date = new Date()) => {
  const IST_OFFSET = 5.5 * 60 * 60 * 1000;

  const istDate = new Date(new Date(date).getTime() + IST_OFFSET);

  return new Date(
    Date.UTC(
      istDate.getUTCFullYear(),
      istDate.getUTCMonth(),
      istDate.getUTCDate(),
    ),
  );
};

// Add days to a date
const addDays = (date, days) => {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
};

// Find the next collection date
const getNextCollectionDate = (today) => {
  const day = today.getUTCDay();

  let daysToAdd = 0;

  if (day === 1 || day === 3) {
    daysToAdd = 0;
  } else if (day === 2) {
    daysToAdd = 1;
  } else {
    daysToAdd = (1 - day + 7) % 7;
  }

  return addDays(today, daysToAdd);
};

// ==========================================
// PENDING CUSTOMERS
// ==========================================

export const fetchPendingCustomers = async () => {
  const loans = await getPendingCustomerLoans();

  const today = getISTDateOnly();
  const nextCollectionDate = getNextCollectionDate(today);

  const overdue = [];
  const currentUpcoming = [];

  for (const loan of loans) {
    const weeklyAmount = Number(loan.weeklyAmount);

    if (weeklyAmount <= 0) continue;

    // Calculate total amount paid
    const totalPaid = loan.payments.reduce(
      (sum, payment) => sum + Number(payment.amountPaid),
      0,
    );

    // Oldest-due-first allocation
    const paidInstallments = Math.min(
      loan.durationWeeks,
      Math.floor(totalPaid / weeklyAmount),
    );

    const startDate = getISTDateOnly(loan.startDate);

    // Generate weekly instalments
    for (let i = 0; i < loan.durationWeeks; i++) {
      // Skip already paid instalments
      if (i < paidInstallments) continue;

      const dueDate = addDays(startDate, i * 7);

      const installment = {
        customerId: loan.customer.id,
        customerName: loan.customer.name,
        loanId: loan.id,
        loanNo: loan.loanNo,
        collectionDay: loan.customer.collectionDay,
        installmentNumber: i + 1,
        amountDue: weeklyAmount,
        dueDate,
      };

      // Previous missed collections
      if (dueDate < today) {
        overdue.push(installment);
      }

      // Today's or next collection day's instalments
      else if (dueDate.getTime() === nextCollectionDate.getTime()) {
        currentUpcoming.push(installment);
      }
    }
  }

  return {
    overdue,
    currentUpcoming,
  };
};
