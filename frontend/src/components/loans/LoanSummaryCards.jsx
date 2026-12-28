import { Wallet, CheckCircle, Clock, IndianRupee } from "lucide-react";

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function LoanSummaryCard({ title, value, icon: Icon, iconBg, iconColor }) {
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

function LoanSummaryCards({ summary = {} }) {
  const {
    totalLoans = 0,
    activeLoans = 0,
    completedLoans = 0,
    totalPending = 0,
  } = summary;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <LoanSummaryCard
        title="Total Loans"
        value={totalLoans}
        icon={Wallet}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
      />

      <LoanSummaryCard
        title="Active Loans"
        value={activeLoans}
        icon={Clock}
        iconBg="bg-amber-50"
        iconColor="text-amber-600"
      />

      <LoanSummaryCard
        title="Completed Loans"
        value={completedLoans}
        icon={CheckCircle}
        iconBg="bg-green-50"
        iconColor="text-green-600"
      />

      <LoanSummaryCard
        title="Total Pending"
        value={formatCurrency(totalPending)}
        icon={IndianRupee}
        iconBg="bg-red-50"
        iconColor="text-red-600"
      />
    </div>
  );
}

export default LoanSummaryCards;
