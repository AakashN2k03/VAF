import { Banknote, Phone } from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

function CollectionRecords({ customers, onCollect }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[900px]">
          <thead className="text-sm text-slate-500 border-b border-slate-100">
            <tr>
              <th className="px-5 py-4 font-medium">Card No.</th>
              <th className="px-5 py-4 font-medium">Customer</th>
              <th className="px-5 py-4 font-medium">Phone</th>
              <th className="px-5 py-4 font-medium">Weekly Due</th>
              <th className="px-5 py-4 font-medium">Total Paid</th>
              <th className="px-5 py-4 font-medium">Balance</th>
              <th className="px-5 py-4 font-medium">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {customers.map((loan) => (
              <tr key={loan.loanId} className="text-sm hover:bg-slate-50">
                {/* Customer Card Number */}
                <td className="px-5 py-4 text-slate-600">
                  {loan.customer.serialNo}
                </td>

                {/* Customer Name */}
                <td className="px-5 py-4 font-semibold text-slate-800">
                  {loan.customer.name}
                </td>

                {/* Clickable Phone Number */}
                <td className="px-5 py-4">
                  {loan.customer.phone ? (
                    <a
                      href={`tel:${loan.customer.phone}`}
                      className="inline-flex items-center gap-2 text-slate-600 hover:text-emerald-600 transition-colors"
                      title={`Call ${loan.customer.name}`}
                    >
                      <Phone size={15} />
                      <span>{loan.customer.phone}</span>
                    </a>
                  ) : (
                    <span className="text-slate-400">Not available</span>
                  )}
                </td>

                {/* Weekly Amount */}
                <td className="px-5 py-4 font-medium text-slate-700">
                  {formatCurrency(loan.weeklyAmount)}
                </td>

                {/* Total Paid */}
                <td className="px-5 py-4 font-medium text-emerald-600">
                  {formatCurrency(loan.totalPaid)}
                </td>

                {/* Remaining Balance */}
                <td className="px-5 py-4 font-medium text-amber-600">
                  {formatCurrency(loan.remainingBalance)}
                </td>

                {/* Collect Action */}
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => onCollect(loan)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D7C72] hover:bg-[#09665E] text-white text-sm font-semibold"
                  >
                    <Banknote size={16} />
                    Collect
                  </button>
                </td>
              </tr>
            ))}

            {/* Empty State */}
            {customers.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-12 text-slate-400">
                  No customers match this list.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CollectionRecords;
