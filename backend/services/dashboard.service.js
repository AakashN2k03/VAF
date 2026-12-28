import {
  getDashboardKpis,
  getRecentPayments,
  getPendingCustomerLoans,
  getCollectionOverviewData,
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

// ==========================================
// COLLECTION OVERVIEW
// ==========================================

// Find the most recent occurrence of a weekday
const getMostRecentWeekday = (today, targetDay) => {
  const currentDay = today.getUTCDay();
  const daysToSubtract = (currentDay - targetDay + 7) % 7;

  return addDays(today, -daysToSubtract);
};

// ==========================================
// ALLOCATE PAYMENTS TO INSTALMENTS
// ==========================================

const allocateLoanPayments = (loan) => {
  const weeklyAmount = Number(loan.weeklyAmount);

  if (weeklyAmount <= 0) return [];

  const startDate = getISTDateOnly(loan.startDate);

  // Generate all weekly instalments
  const installments = Array.from(
    { length: loan.durationWeeks },
    (_, index) => ({
      dueDate: addDays(startDate, index * 7),
      amountDue: weeklyAmount,
      amountPaid: 0,
    }),
  );

  // Sort payments by payment date
  const payments = [...loan.payments].sort(
    (a, b) => new Date(a.paymentDate) - new Date(b.paymentDate),
  );

  // Allocate each payment to the oldest eligible instalment
  for (const payment of payments) {
    const paymentDate = getISTDateOnly(payment.paymentDate);

    let remaining = Math.round(Number(payment.amountPaid) * 100);

    for (const installment of installments) {
      // Do not allocate payment to future instalments
      if (installment.dueDate > paymentDate) continue;

      const dueCents = Math.round(installment.amountDue * 100);
      const paidCents = Math.round(installment.amountPaid * 100);

      const outstandingCents = dueCents - paidCents;

      if (outstandingCents <= 0) continue;

      const allocated = Math.min(remaining, outstandingCents);

      installment.amountPaid += allocated / 100;
      remaining -= allocated;

      if (remaining <= 0) break;
    }
  }

  return installments;
};

// ==========================================
// CALCULATE COLLECTION PERFORMANCE
// ==========================================

export const fetchCollectionOverview = async () => {
  const loans = await getCollectionOverviewData();

  const today = getISTDateOnly();

  // Latest Monday and Wednesday collection dates
  const latestMonday = getMostRecentWeekday(today, 1);
  const latestWednesday = getMostRecentWeekday(today, 3);

  // Allocate payments to their oldest eligible instalments
  const processedLoans = loans.map((loan) => ({
    ...loan,
    installments: allocateLoanPayments(loan),
  }));

  // Calculate collection performance for a particular day
  const calculatePerformance = (targetDate, targetDay) => {
    const scheduledInstallments = [];

    for (const loan of processedLoans) {
      if (loan.customer.collectionDay !== targetDay) continue;

      for (const installment of loan.installments) {
        if (installment.dueDate.getTime() === targetDate.getTime()) {
          scheduledInstallments.push({
            customerId: loan.customer.id,
            amountDue: installment.amountDue,
            amountPaid: installment.amountPaid,
          });
        }
      }
    }

    // Customers who completed their instalment
    const paidCustomers = new Set(
      scheduledInstallments
        .filter((item) => item.amountPaid >= item.amountDue)
        .map((item) => item.customerId),
    );

    // Total expected collection
    const totalExpected = scheduledInstallments.reduce(
      (sum, item) => sum + item.amountDue,
      0,
    );

    // Total amount allocated to these instalments
    const totalCollected = scheduledInstallments.reduce(
      (sum, item) => sum + Math.min(item.amountPaid, item.amountDue),
      0,
    );

    // Unique scheduled customers
    const totalCustomers = new Set(
      scheduledInstallments.map((item) => item.customerId),
    ).size;

    return {
      date: targetDate.toISOString().slice(0, 10),
      paidCustomers: paidCustomers.size,
      totalCustomers,
      totalCollected,
      totalExpected,
      collectionPercentage:
        totalExpected > 0
          ? Number(((totalCollected / totalExpected) * 100).toFixed(2))
          : 0,
    };
  };

  return {
    monday: calculatePerformance(latestMonday, "MONDAY"),
    wednesday: calculatePerformance(latestWednesday, "WEDNESDAY"),
  };
};
