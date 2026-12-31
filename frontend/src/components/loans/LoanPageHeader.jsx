import { Plus } from "lucide-react";

function LoanPageHeader({ onCreateLoan }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
