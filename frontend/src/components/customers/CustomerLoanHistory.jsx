import { useEffect, useState } from "react";
import { ArrowLeft, Phone, RefreshCw } from "lucide-react";

// Format currency
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

// Format collection day
const formatCollectionDay = (day) => {
  if (!day) return "—";

  return day.charAt(0) + day.slice(1).toLowerCase();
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

// Format loan status
const getLoanStatus = (status) => {
  switch (status) {
    case "ACTIVE":
      return "Active";
    case "COMPLETED":
      return "Closed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Unknown";
  }
};

// Calculate total received for a loan
const getReceivedAmount = (loan) => {
  return (loan.payments || []).reduce(
    (total, payment) => total + Number(payment.amountPaid || 0),
    0,
  );
};

// Calculate pending amount for a loan
const getPendingAmount = (loan) => {
  return Math.max(
    0,
    Number(loan.principalAmount || 0) - getReceivedAmount(loan),
  );
};

function CustomerLoanHistory({ customer, onBack }) {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load currently available loan data
  const fetchLoanHistory = async () => {
    try {
      setLoading(true);
      setError("");

      // Temporary: use the loan data received from Customers.jsx.
      // Replace this with the loan-history GET API when implemented.
      setLoans(customer.loans || []);
    } catch (error) {
      setError("Failed to fetch loan history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoanHistory();
  }, [customer.id]);

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-[#0D7C72] hover:text-[#09665E] text-sm font-medium transition"
      >
        <ArrowLeft size={17} />
        Back to customer details
      </button>

      {/* Customer Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#F0F9F7] text-[#0D7C72] flex items-center justify-center text-2xl font-semibold shrink-0">
            {customer.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#10182D]">
              {customer.name}
            </h2>

            <p className="text-slate-500 text-sm mt-1">
              Card {customer.serialNo} ·{" "}
              {formatCollectionDay(customer.collectionDay)} collection
            </p>
          </div>
        </div>

        <a
          href={`tel:${customer.phone}`}
          className="flex items-center justify-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] text-white px-5 py-3 rounded-xl font-semibold text-sm transition"
        >
          <Phone size={17} />
          {customer.phone}
        </a>
      </div>

      {/* Page Heading */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#10182D]">Loan History</h2>

          <p className="text-sm text-slate-500 mt-1">
            All loans associated with this customer
          </p>
        </div>

        <button
          type="button"
          onClick={fetchLoanHistory}
          disabled={loading}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-[#0D7C72] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Loan History Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead>
              <tr className="text-sm text-slate-500 border-b border-slate-100">
                <th className="px-5 py-4 font-medium">Loan No.</th>
                <th className="px-5 py-4 font-medium">Principal</th>
                <th className="px-5 py-4 font-medium">Disbursed</th>
                <th className="px-5 py-4 font-medium">Upfront Interest</th>
                <th className="px-5 py-4 font-medium">Received</th>
                <th className="px-5 py-4 font-medium">Pending</th>
                <th className="px-5 py-4 font-medium">Start Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400">
                    Loading loan history...
                  </td>
                </tr>
              ) : loans.length > 0 ? (
                loans.map((loan) => {
                  const receivedAmount = getReceivedAmount(loan);
                  const pendingAmount = getPendingAmount(loan);
                  const status = getLoanStatus(loan.status);

                  const statusStyles = {
                    Active: "bg-emerald-50 text-emerald-700",
                    Closed: "bg-slate-100 text-slate-600",
                    Cancelled: "bg-red-50 text-red-600",
                    Unknown: "bg-amber-50 text-amber-700",
                  };

                  return (
                    <tr
                      key={loan.id}
                      className="text-sm hover:bg-slate-50 transition"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {loan.loanNo}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {formatCurrency(loan.principalAmount)}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {formatCurrency(loan.disbursedAmount)}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {formatCurrency(loan.upfrontInterestAmount)}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {formatCurrency(receivedAmount)}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-800">
                        {formatCurrency(pendingAmount)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(loan.startDate)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                            statusStyles[status] || statusStyles.Unknown
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center text-sm text-slate-400 py-12"
                  >
                    No loan history found for this customer.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CustomerLoanHistory;
