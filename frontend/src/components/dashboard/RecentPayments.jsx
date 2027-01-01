import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { formatCurrency } from "./dashboardData";
import api from "../../services/api";

function RecentPayments({ onViewAll }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch recent payments when component loads
  useEffect(() => {
    const fetchRecentPayments = async () => {
      try {
        const response = await api.get("/api/dashboard/recent-payments");

        if (response.data.success) {
          setPayments(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch recent payments:", error);
        setError("Failed to load recent payments.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecentPayments();
  }, []);

  // Format payment date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-6 flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-lg">Recent payments</h3>
          <p className="text-xs text-slate-400 mt-1">
            Latest payment transactions
          </p>
        </div>

        <button
          onClick={onViewAll}
          className="text-sm text-[#0D7C72] font-semibold flex items-center gap-1"
        >
          View all <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[650px]">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-6 py-4 font-medium">Customer</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Method</th>
              <th className="px-6 py-4 font-medium text-right">Late Fee</th>
              <th className="px-6 py-4 font-medium text-right">Amount</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center py-8 text-slate-400">
                  Loading recent payments...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="5" className="text-center py-8 text-red-500">
                  {error}
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-8 text-slate-400">
                  No payment transactions found.
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment.id} className="text-sm">
                  <td className="px-6 py-4 font-medium">
                    {payment.customerName}
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    {formatDate(payment.paymentDate)}
                  </td>

                  <td className="px-6 py-4">
                    <span className="bg-slate-100 px-3 py-1 rounded-full text-xs">
                      {payment.paymentMode === "GPAY"
                        ? "GPay"
                        : payment.paymentMode}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right text-slate-600">
                    {formatCurrency(Number(payment.lateFeePaid || 0))}
                  </td>

                  <td className="px-6 py-4 text-right font-semibold">
                    {formatCurrency(Number(payment.amountPaid))}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default RecentPayments;
