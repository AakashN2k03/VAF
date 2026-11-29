import { Plus } from "lucide-react";

function LoanPageHeader({ onCreateLoan }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-[#10182D]">Loan Management</h1>

        <p className="text-sm text-slate-500 mt-1">
          Manage customer loans and repayment details.
        </p>
      </div>

      <button
        onClick={onCreateLoan}
        className="flex items-center justify-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
      >
        <Plus size={18} />
        Create New Loan
      </button>
    </div>
  );
}

export default LoanPageHeader;
