import { useEffect, useState } from "react";

import NewLoanModal from "./NewLoanModal";
import LoanPageHeader from "./LoanPageHeader";
import LoanSummaryCards from "./LoanSummaryCards";
import LoanRecords from "./LoanRecords";

import api from "../../services/api.js";

// Temporary loan records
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

function Loans() {
  // Modal state
  const [showNewLoanModal, setShowNewLoanModal] = useState(false);

  // Customer data
  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [customerError, setCustomerError] = useState("");

  // Loan creation state
  const [creatingLoan, setCreatingLoan] = useState(false);
  const [loanError, setLoanError] = useState("");

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setCustomersLoading(true);
      setCustomerError("");

      const response = await api.get("/api/customers");

      setCustomers(response.data.data);
    } catch (error) {
      setCustomerError(
        error.response?.data?.message || "Failed to fetch customers.",
      );
    } finally {
      setCustomersLoading(false);
    }
  };

  // Fetch customers when component loads
  useEffect(() => {
    fetchCustomers();
  }, []);

  // Create loan using POST API
  const handleCreateLoan = async (loanData) => {
    try {
      setCreatingLoan(true);
      setLoanError("");

      const payload = {
        customerId: loanData.customerId,
        principalAmount: loanData.principalAmount,
        upfrontInterestAmount: loanData.upfrontInterestAmount,
        durationWeeks: loanData.durationWeeks,
        startDate: loanData.startDate,
      };

      const response = await api.post("/api/loans", payload);

      console.log("Loan created successfully:", response.data);

      setShowNewLoanModal(false);
    } catch (error) {
      setLoanError(error.response?.data?.message || "Failed to create loan.");
    } finally {
      setCreatingLoan(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <LoanPageHeader onCreateLoan={() => setShowNewLoanModal(true)} />

      {/* Summary Cards */}
      <LoanSummaryCards loans={sampleLoans} />

      {/* Customer API Error */}
      {customerError && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {customerError}
        </div>
      )}

      {/* Loan Records */}
      <LoanRecords loans={sampleLoans} />

      {/* New Loan Modal */}
      {showNewLoanModal && (
        <NewLoanModal
          customers={customers}
          onClose={() => {
            setShowNewLoanModal(false);
            setLoanError("");
          }}
          onCreate={handleCreateLoan}
          creatingLoan={creatingLoan}
          loanError={loanError}
        />
      )}

      {/* Customer loading state */}
      {customersLoading && (
        <p className="text-xs text-slate-400">
          Loading customer information...
        </p>
      )}
    </div>
  );
}

export default Loans;
