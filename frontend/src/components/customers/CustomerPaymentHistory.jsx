import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Phone,
  RefreshCw,
  Receipt,
  Wallet,
  CreditCard,
  CalendarDays,
} from "lucide-react";

// Format collection day
const formatCollectionDay = (day) => {
  if (!day) return "Not available";

  return day.charAt(0) + day.slice(1).toLowerCase();
};

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
};

// Format date
const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Format payment mode
const formatPaymentMode = (mode) => {
  if (!mode) return "—";

  return mode.charAt(0) + mode.slice(1).toLowerCase();
};

// Main Customer Payment History component
function CustomerPaymentHistory({ customer, onBack }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Prepare payments from all customer loans
  const fetchPaymentHistory = () => {
    setLoading(true);

    const allPayments = (customer?.loans || [])
      .flatMap((loan) =>
        (loan.payments || []).map((payment) => ({
          ...payment,
          loanNo: loan.loanNo,
          loanId: loan.id,
        })),
      )
      .sort(
        (a, b) =>
          new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime(),
      );

    setPayments(allPayments);
    setLoading(false);
  };

  // Load payment history
  useEffect(() => {
    fetchPaymentHistory();
  }, [customer]);

  if (!customer) return null;

  // Summary calculations
  const totalLoans = (customer.loans || []).length;

  const totalCollected = payments.reduce(
    (sum, payment) => sum + Number(payment.amountPaid || 0),
    0,
  );

  const totalTransactions = payments.length;

  // Summary cards
  const summaryCards = [
    {
      title: "Total Loans",
      value: totalLoans,
      icon: Wallet,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Total Collected",
      value: formatCurrency(totalCollected),
      icon: Receipt,
      iconBg: "bg-teal-50",
      iconColor: "text-teal-600",
    },
    {
      title: "Total Transactions",
      value: totalTransactions,
      icon: CreditCard,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
  ];

  return (
    <div className="min-h-full bg-slate-50 p-6 lg:p-9">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="mb-7 flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-900"
      >
        <ArrowLeft size={17} />
        Back to customer details
      </button>

      {/* Customer Header */}
      <div className="mb-6 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-2xl font-semibold text-teal-700">
            {customer.name?.charAt(0)?.toUpperCase()}
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {customer.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Card {customer.serialNo} ·{" "}
              {formatCollectionDay(customer.collectionDay)} collection
            </p>
          </div>
        </div>

        <a
          href={`tel:${customer.phone}`}
          className="flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Phone size={17} />
          {customer.phone}
        </a>
      </div>

      {/* Page Heading */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payment History</h1>

          <p className="mt-1 text-sm text-slate-500">
            View all payment transactions made by this customer
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPaymentHistory}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {card.value}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon size={22} className={card.iconColor} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment History Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            All Transactions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Payments across all customer loans
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-6 py-4">Loan No.</th>
                <th className="px-6 py-4">Payment Date</th>
                <th className="px-6 py-4">Amount Paid</th>
                <th className="px-6 py-4">Payment Mode</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    Loading payment history...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <CalendarDays size={22} className="text-slate-400" />
                      </div>

                      <p className="font-medium text-slate-700">
                        No payment transactions found
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Payments will appear here once they are recorded.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((payment, index) => (
                  <tr
                    key={`${payment.loanId}-${index}`}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <span className="font-semibold text-teal-700">
                        {payment.loanNo}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(payment.paymentDate)}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                      {formatCurrency(payment.amountPaid)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          payment.paymentMode === "CASH"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-teal-50 text-teal-700"
                        }`}
                      >
                        {formatPaymentMode(payment.paymentMode)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {!loading && payments.length > 0 && (
          <div className="border-t border-slate-200 px-6 py-4">
            <p className="text-sm text-slate-500">
              Showing {payments.length} payment transactions
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerPaymentHistory;
