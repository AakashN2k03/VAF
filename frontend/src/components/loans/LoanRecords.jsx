import { Search, X } from "lucide-react";
import LoanPageHeader from "./LoanPageHeader";

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function LoanRecords({
  loans = [],
  activeTab,
  onTabChange,
  searchTerm,
  onSearchChange,
  pagination,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onCreateLoan,
}) {
  const tabs = [
    { label: "All Loans", value: "ALL" },
    { label: "Active Loans", value: "ACTIVE" },
    { label: "Completed Loans", value: "COMPLETED" },
    { label: "Cancelled Loans", value: "CANCELLED" },
  ];

  const totalRecords = pagination?.totalRecords || 0;
  const totalPages = pagination?.totalPages || 0;

  const startRecord = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const endRecord = Math.min(currentPage * pageSize, totalRecords);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#10182D]">Loan Records</h2>

            <p className="text-sm text-slate-500 mt-1">
              View and manage all loan accounts.
            </p>
          </div>

          {/* Search and New Loan Button */}
          <div className="flex items-center gap-3 w-full lg:w-auto">
            {/* Search */}
            <div className="relative flex-1 lg:w-80 lg:flex-none">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search customer or loan..."
                className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition"
                  title="Clear search"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* New Loan Button */}
            <div className="shrink-0">
              <LoanPageHeader onCreateLoan={onCreateLoan} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mt-5 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => onTabChange(tab.value)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${
                activeTab === tab.value
                  ? "bg-[#0D7C72] text-white"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="px-5 py-4">Loan ID</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Loan Amount</th>
              <th className="px-5 py-4">Disbursed</th>
              <th className="px-5 py-4">Paid</th>
              <th className="px-5 py-4">Pending</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loans.length > 0 ? (
              loans.map((loan) => (
                <tr key={loan.id} className="hover:bg-slate-50 transition">
                  {/* Loan ID */}
                  <td className="px-5 py-4">
                    <span className="font-semibold text-[#172554] text-sm">
                      {loan.loanNo}
                    </span>

                    <p className="text-xs text-slate-400 mt-1">
                      {formatDate(loan.startDate)}
                    </p>
                  </td>

                  {/* Customer */}
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800 text-sm">
                      {loan.customer?.name || "-"}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      {loan.customer?.serialNo || "-"}
                    </p>
                  </td>

                  {/* Principal Amount */}
                  <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                    {formatCurrency(loan.principalAmount)}
                  </td>

                  {/* Disbursed Amount */}
                  <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                    {formatCurrency(loan.disbursedAmount)}
                  </td>

                  {/* Actual Paid Amount */}
                  <td className="px-5 py-4 text-sm text-green-600 font-medium">
                    {formatCurrency(loan.paidAmount)}
                  </td>

                  {/* Actual Pending Amount */}
                  <td className="px-5 py-4 text-sm text-red-600 font-medium">
                    {formatCurrency(loan.pendingAmount)}
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                        loan.status === "ACTIVE"
                          ? "bg-green-50 text-green-700"
                          : loan.status === "COMPLETED"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {loan.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
                  className="text-center py-12 text-slate-400 text-sm"
                >
                  No loan records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span>
            Showing {startRecord} - {endRecord} of {totalRecords} loan records
          </span>

          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(e.target.value)}
            className="border border-slate-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400"
          >
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>

          <span>per page</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <span className="text-sm text-slate-600">
            Page {currentPage} of {Math.max(totalPages, 1)}
          </span>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages || totalPages === 0}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoanRecords;
