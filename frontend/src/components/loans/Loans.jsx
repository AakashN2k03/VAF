import { useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Wallet,
  CheckCircle,
  Clock,
  IndianRupee,
} from "lucide-react";

import NewLoanModal from "./NewLoanModal";

const sampleLoans = [
  {
    id: 1,
    loanNo: "LN-001",
    customer: "Ramesh Kumar",
    serialNo: "CUS-001",
    principal: 50000,
    paid: 20000,
    pending: 30000,
    duration: 10,
    status: "ACTIVE",
    startDate: "10 Nov 2026",
  },
  {
    id: 2,
    loanNo: "LN-002",
    customer: "Priya Devi",
    serialNo: "CUS-002",
    principal: 30000,
    paid: 30000,
    pending: 0,
    duration: 10,
    status: "COMPLETED",
    startDate: "01 Sep 2026",
  },
  {
    id: 3,
    loanNo: "LN-003",
    customer: "Suresh",
    serialNo: "CUS-003",
    principal: 40000,
    paid: 12000,
    pending: 28000,
    duration: 10,
    status: "ACTIVE",
    startDate: "15 Nov 2026",
  },
];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function Loans() {
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewLoanModal, setShowNewLoanModal] = useState(false);

  const filteredLoans = sampleLoans.filter((loan) => {
    const matchesTab = activeTab === "ALL" || loan.status === activeTab;

    const matchesSearch =
      loan.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.serialNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.loanNo.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const totalLoans = sampleLoans.length;

  const activeLoans = sampleLoans.filter(
    (loan) => loan.status === "ACTIVE",
  ).length;

  const completedLoans = sampleLoans.filter(
    (loan) => loan.status === "COMPLETED",
  ).length;

  const totalPending = sampleLoans.reduce((sum, loan) => sum + loan.pending, 0);

  const handleCreateLoan = (loanData) => {
    console.log("New Loan Data:", loanData);
    setShowNewLoanModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#10182D]">Loan Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage customer loans and repayment details.
          </p>
        </div>

        <button
          onClick={() => setShowNewLoanModal(true)}
          className="flex items-center justify-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
        >
          <Plus size={18} />
          Create New Loan
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Loans"
          value={totalLoans}
          icon={Wallet}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />

        <SummaryCard
          title="Active Loans"
          value={activeLoans}
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />

        <SummaryCard
          title="Completed Loans"
          value={completedLoans}
          icon={CheckCircle}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />

        <SummaryCard
          title="Total Pending"
          value={formatCurrency(totalPending)}
          icon={IndianRupee}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
      </div>

      {/* Loans Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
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
            {[
              { label: "All Loans", value: "ALL" },
              { label: "Active Loans", value: "ACTIVE" },
              { label: "Completed Loans", value: "COMPLETED" },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${
                  activeTab === tab.value
                    ? " bg-[#0D7C72]  text-white"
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
                        {loan.customer}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {loan.serialNo}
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

        <div className="px-5 py-4 border-t border-slate-100 text-sm text-slate-500">
          Showing {filteredLoans.length} of {totalLoans} loan records
        </div>
      </div>

      {/* New Loan Modal */}
      {showNewLoanModal && (
        <NewLoanModal
          customers={[]}
          onClose={() => setShowNewLoanModal(false)}
          onCreate={handleCreateLoan}
        />
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 font-medium">{title}</p>

        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}
        >
          <Icon size={20} className={iconColor} />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-[#10182D] mt-3">{value}</h3>
    </div>
  );
}

export default Loans;
