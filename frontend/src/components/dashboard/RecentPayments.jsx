import { ArrowUpRight } from "lucide-react";
import { recentPayments, formatCurrency } from "./dashboardData";

function RecentPayments({ onViewAll }) {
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
        <table className="w-full text-left min-w-[600px]">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-6 py-4 font-medium">Customer</th>
              <th className="px-6 py-4 font-medium">Customer ID</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Method</th>
              <th className="px-6 py-4 font-medium text-right">Amount</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {recentPayments.map((payment) => (
              <tr key={payment.id} className="text-sm">
                <td className="px-6 py-4 font-medium">{payment.name}</td>

                <td className="px-6 py-4 text-slate-500">{payment.id}</td>

                <td className="px-6 py-4 text-slate-500">{payment.date}</td>

                <td className="px-6 py-4">
                  <span className="bg-slate-100 px-3 py-1 rounded-full text-xs">
                    {payment.method}
                  </span>
                </td>

                <td className="px-6 py-4 text-right font-semibold">
                  {formatCurrency(payment.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default RecentPayments;
