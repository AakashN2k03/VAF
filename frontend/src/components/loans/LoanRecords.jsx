import { useState } from "react";
import { Search, Eye, Pencil } from "lucide-react";

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function LoanRecords({ loans }) {
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredLoans = loans.filter((loan) => {
    const matchesTab = activeTab === "ALL" || loan.status === activeTab;

    const matchesSearch =
      loan.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.customer.serialNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.loanNo.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const tabs = [
    { label: "All Loans", value: "ALL" },
    { label: "Active Loans", value: "ACTIVE" },
    { label: "Completed Loans", value: "COMPLETED" },
  ];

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

          {/* Search */}
          <div className="relative w-full lg:w-80">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search customer, card or loan..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mt-5 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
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
              <th className="px-5 py-4">Paid</th>
              <th className="px-5 py-4">Pending</th>
              <th className="px-5 py-4">Duration</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredLoans.length > 0 ? (
              filteredLoans.map((loan) => (
                <tr key={loan.id} className="hover:bg-slate-50 transition">
                  <td className="px-5 py-4">
                    <span className="font-semibold text-[#172554] text-sm">
                      {loan.loanNo}
                    </span>

                    <p className="text-xs text-slate-400 mt-1">
                      {loan.startDate}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800 text-sm">
                      {loan.customer.name}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      {loan.customer.serialNo}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                    {formatCurrency(loan.principal)}
                  </td>

                  <td className="px-5 py-4 text-sm text-green-600 font-medium">
                    {formatCurrency(loan.paid)}
                  </td>

                  <td className="px-5 py-4 text-sm text-red-600 font-medium">
                    {formatCurrency(loan.pending)}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {loan.duration} Weeks
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                        loan.status === "ACTIVE"
                          ? "bg-green-50 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {loan.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        title="View Loan"
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit Loan"
                        className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                      >
                        <Pencil size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="8"
                  className="text-center py-12 text-slate-400 text-sm"
                >
                  No loan records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-slate-100 text-sm text-slate-500">
        Showing {filteredLoans.length} of {loans.length} loan records
      </div>
    </div>
  );
}

export default LoanRecords;
