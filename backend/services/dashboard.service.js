import {
  getDashboardKpis,
  getRecentPayments,
  getPendingCustomerLoans,
  getCollectionOverviewData,
  getLatePaymentsReceivedData,
  getWeeklyCollectionTrendsData,
} from "../repositories/dashboard.repository.js";

// ==========================================
// DASHBOARD KPI
// ==========================================

export const fetchDashboardKpis = async () => {
  const kpis = await getDashboardKpis();

  return {
    totalCollectedToday: kpis.totalCollectedToday,
    totalDisbursedToday: kpis.totalDisbursedToday,
    yetToCollect: kpis.yetToCollect,
    activeLoans: kpis.activeLoans,
  };
};

// ==========================================
// RECENT PAYMENTS
// ==========================================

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
    lateFeePaid: payment.lateFeePaid,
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

export const fetchPendingCustomers = async ({
  type = "overdue",
  page = 1,
  limit = 10,
  search = "",
}) => {
  const today = getISTDateOnly();
  const nextCollectionDate = getNextCollectionDate(today);

  const skip = (page - 1) * limit;

  const result = await getPendingCustomerLoans({
    type,
    today,
    nextCollectionDate,
    skip,
    take: limit,
    search,
  });

  const customers = result.installments.map((installment) => {
    const dueDate = getISTDateOnly(installment.dueDate);

    const amountDue = Number(installment.amountDue);
    const storedLateFee = Number(installment.lateFee);

    const calculatedLateFee = dueDate <= today ? 200 : 0;

    const lateFee = Math.max(storedLateFee, calculatedLateFee);

    return {
      installmentId: installment.id,
      customerId: installment.loan.customer.id,
      customerName: installment.loan.customer.name,
      loanId: installment.loan.id,
      loanNo: installment.loan.loanNo,
      collectionDay: installment.loan.customer.collectionDay,
      installmentNumber: installment.installmentNo,
      amountDue,
      lateFee,
      totalDue: amountDue + lateFee,
      dueDate,
    };
  });

  return {
    customers,
    pagination: {
      page,
      limit,
      totalRecords: result.totalRecords,
      totalPages: Math.ceil(result.totalRecords / limit),
    },
  };
};

// ==========================================
// COLLECTION OVERVIEW
// ==========================================

// Get Monday of the current week (IST calendar date)
const getCurrentWeekStart = (today) => {
  const day = today.getUTCDay();
  const daysFromMonday = (day + 6) % 7;

  return addDays(today, -daysFromMonday);
};

// Calculate collection performance for Monday or Wednesday
const calculateCollectionPerformance = (
  installments,
  targetDate,
  targetDay,
) => {
  const scheduledInstallments = installments.filter((installment) => {
    const dueDate = getISTDateOnly(installment.dueDate);

    return (
      dueDate.getTime() === targetDate.getTime() &&
      installment.loan.customer.collectionDay === targetDay
    );
  });

  const customerTotals = new Map();

  let totalExpected = 0;
  let totalCollected = 0;

  for (const installment of scheduledInstallments) {
    const amountDue = Number(installment.amountDue);

    const amountCollected = installment.allocations
      .filter((allocation) => {
        const paymentDate = getISTDateOnly(allocation.payment.paymentDate);

        return paymentDate <= targetDate;
      })
      .reduce(
        (sum, allocation) => sum + Number(allocation.installmentAmountApplied),
        0,
      );

    const collectedForInstallment = Math.min(amountCollected, amountDue);

    totalExpected += amountDue;
    totalCollected += collectedForInstallment;

    const customerId = installment.loan.customer.id;

    if (!customerTotals.has(customerId)) {
      customerTotals.set(customerId, {
        allInstallmentsPaid: true,
      });
    }

    const isPaid = amountCollected >= amountDue;

    if (!isPaid) {
      customerTotals.get(customerId).allInstallmentsPaid = false;
    }
  }

  const totalCustomers = customerTotals.size;

  const paidCustomers = [...customerTotals.values()].filter(
    (customer) => customer.allInstallmentsPaid,
  ).length;

  return {
    date: targetDate.toISOString().slice(0, 10),
    paidCustomers,
    totalCustomers,
    pendingCustomers: totalCustomers - paidCustomers,
    totalCollected: Number(totalCollected.toFixed(2)),
    totalExpected: Number(totalExpected.toFixed(2)),
    collectionPercentage:
      totalExpected > 0
        ? Number(((totalCollected / totalExpected) * 100).toFixed(2))
        : 0,
  };
};

// ==========================================
// LATE PAYMENTS RECEIVED
// ==========================================

const calculateLatePaymentsReceived = (payments) => {
  const lateCustomerIds = new Set();

  let totalLateAmount = 0;

  for (const payment of payments) {
    const paymentDate = getISTDateOnly(payment.paymentDate);

    const lateAllocations = payment.allocations.filter((allocation) => {
      const dueDate = getISTDateOnly(allocation.installment.dueDate);

      return paymentDate > dueDate;
    });

    if (lateAllocations.length === 0) {
      continue;
    }

    lateCustomerIds.add(payment.loan.customer.id);

    for (const allocation of lateAllocations) {
      totalLateAmount += Number(allocation.installmentAmountApplied);
    }
  }

  return {
    totalLateAmount: Number(totalLateAmount.toFixed(2)),
    lateCustomers: lateCustomerIds.size,
  };
};

// ==========================================
// FETCH COLLECTION OVERVIEW
// ==========================================

export const fetchCollectionOverview = async () => {
  const today = getISTDateOnly();

  const weekStart = getCurrentWeekStart(today);
  const weekEnd = addDays(weekStart, 7);

  const monday = weekStart;
  const wednesday = addDays(weekStart, 2);

  // Fetch scheduled instalments and late payments
  const [installments, latePayments] = await Promise.all([
    getCollectionOverviewData(weekStart, weekEnd),
    getLatePaymentsReceivedData(weekStart, weekEnd),
  ]);

  const latePaymentSummary = calculateLatePaymentsReceived(latePayments);

  return {
    monday: calculateCollectionPerformance(installments, monday, "MONDAY"),

    wednesday: calculateCollectionPerformance(
      installments,
      wednesday,
      "WEDNESDAY",
    ),

    latePaymentsReceived: latePaymentSummary,
  };
};

// ==========================================
// WEEKLY COLLECTION TRENDS
// ==========================================

export const fetchWeeklyCollectionTrends = async () => {
  const today = getISTDateOnly();

  // Monday of the current week
  const currentWeekStart = getCurrentWeekStart(today);

  // Start date: Monday, six weeks before current week
  const startDate = addDays(currentWeekStart, -42);

  // End date: Monday of next week (exclusive)
  const endDate = addDays(currentWeekStart, 7);

  // Fetch all payments received during these seven weeks
  const payments = await getWeeklyCollectionTrendsData(startDate, endDate);

  // Create seven weekly records
  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const weekStart = addDays(startDate, index * 7);
    const weekEnd = addDays(weekStart, 6);

    const formatDate = (date) =>
      new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(date);

    return {
      weekNumber: index + 1,
      weekStart: weekStart.toISOString().slice(0, 10),
      weekEnd: weekEnd.toISOString().slice(0, 10),
      weekLabel: `${formatDate(weekStart)} - ${formatDate(weekEnd)}`,
      totalCollected: 0,
    };
  });

  // Add each payment to its corresponding week
  for (const payment of payments) {
    const paymentDate = getISTDateOnly(payment.paymentDate);

    const daysFromStart =
      (paymentDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000);

    const weekIndex = Math.floor(daysFromStart / 7);

    if (weekIndex < 0 || weekIndex >= 7) {
      continue;
    }

    const collectedAmount = payment.allocations.reduce(
      (sum, allocation) => sum + Number(allocation.installmentAmountApplied),
      0,
    );

    weeklyData[weekIndex].totalCollected += collectedAmount;
  }

  // Return formatted collection amounts
  return weeklyData.map((week) => ({
    ...week,
    totalCollected: Number(week.totalCollected.toFixed(2)),
  }));
};
