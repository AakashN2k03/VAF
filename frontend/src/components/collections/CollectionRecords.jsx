import { Banknote, Phone } from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

function CollectionRecords({
  customers,
  onCollect,
  pagination,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) {
  const startRecord =
    pagination.totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const endRecord = Math.min(currentPage * pageSize, pagination.totalRecords);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[900px]">
          <thead className="text-sm text-slate-500 border-b border-slate-100">
            <tr>
              <th className="px-5 py-4 font-medium">Serial No.</th>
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
                <td className="px-5 py-4 text-slate-600">
                  {loan.customer.serialNo}
                </td>

                <td className="px-5 py-4 font-semibold text-slate-800">
                  {loan.customer.name}
                </td>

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

                <td className="px-5 py-4 font-medium text-slate-700">
                  {formatCurrency(loan.weeklyAmount)}
                </td>

                <td className="px-5 py-4 font-medium text-emerald-600">
                  {formatCurrency(loan.totalPaid)}
                </td>

                <td className="px-5 py-4 font-medium text-amber-600">
                  {formatCurrency(loan.remainingBalance)}
                </td>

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

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-slate-100">
        <p className="text-sm text-slate-500">
          Showing {startRecord} - {endRecord} of {pagination.totalRecords}{" "}
          customers
        </p>

        <div className="flex items-center gap-3">
          {/* Page Size */}
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(event.target.value)}
            className="border border-slate-200 rounded-lg px-2 py-2 text-sm text-slate-600 outline-none"
          >
            {[10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>

          {/* Previous */}
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
          >
            Previous
          </button>

          {/* Current Page */}
          <span className="text-sm text-slate-600 whitespace-nowrap">
            Page {currentPage} of {pagination.totalPages}
          </span>

          {/* Next */}
          <button
            type="button"
            disabled={currentPage >= pagination.totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default CollectionRecords;
