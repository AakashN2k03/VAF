import {
  getDashboardKpis,
  getRecentPayments,
} from "../repositories/dashboard.repository.js";

export const fetchDashboardKpis = async () => {
  const kpis = await getDashboardKpis();

  return {
    totalCollectedToday: kpis.totalCollectedToday,
    totalDisbursedToday: kpis.totalDisbursedToday,
    pendingCollections: kpis.pendingCollections,
    activeLoans: kpis.activeLoans,
  };
};

// Fetch recent payment transactions for dashboard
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
