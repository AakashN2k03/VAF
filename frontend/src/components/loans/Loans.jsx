import { useCallback, useEffect, useState } from "react";

import NewLoanModal from "./NewLoanModal";
import LoanPageHeader from "./LoanPageHeader";
import LoanSummaryCards from "./LoanSummaryCards";
import LoanRecords from "./LoanRecords";

import api from "../../services/api.js";

function Loans() {
  // Modal state
  const [showNewLoanModal, setShowNewLoanModal] = useState(false);

  // Customer data
  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [customerError, setCustomerError] = useState("");

  // Loan data
  const [loans, setLoans] = useState([]);
  const [loansLoading, setLoansLoading] = useState(true);
  const [loansError, setLoansError] = useState("");

  // Overall loan summary
  const [summary, setSummary] = useState({
    totalLoans: 0,
    activeLoans: 0,
    completedLoans: 0,
    totalPending: 0,
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [pagination, setPagination] = useState({
    totalRecords: 0,
    currentPage: 1,
    pageSize: 10,
    totalPages: 0,
  });

  // Search and status filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");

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

  // Fetch loans with pagination and filters
  const fetchLoans = useCallback(async () => {
    try {
      setLoansLoading(true);
      setLoansError("");

      const response = await api.get("/api/loans", {
        params: {
          page: currentPage,
          limit: pageSize,
          search: searchTerm.trim(),
          status: activeTab,
        },
      });

      setLoans(response.data.data);
      setPagination(response.data.pagination);
      setSummary(response.data.summary);
    } catch (error) {
      setLoansError(error.response?.data?.message || "Failed to fetch loans.");
    } finally {
      setLoansLoading(false);
    }
  }, [currentPage, pageSize, searchTerm, activeTab]);

  // Fetch customers when component loads
  useEffect(() => {
    fetchCustomers();
  }, []);

  // Fetch loans whenever pagination or filters change
  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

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

      // Refresh loan records after successful creation
      await fetchLoans();

      setShowNewLoanModal(false);
    } catch (error) {
      setLoanError(error.response?.data?.message || "Failed to create loan.");
    } finally {
      setCreatingLoan(false);
    }
  };

  // Update search and reset pagination
  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // Update status filter and reset pagination
  const handleTabChange = (value) => {
    setActiveTab(value);
    setCurrentPage(1);
  };

  // Update page size and reset pagination
  const handlePageSizeChange = (value) => {
    setPageSize(Number(value));
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <LoanPageHeader onCreateLoan={() => setShowNewLoanModal(true)} />

      {/* Overall Summary Cards */}
      <LoanSummaryCards summary={summary} />

      {/* Customer API Error */}
      {customerError && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {customerError}
        </div>
      )}

      {/* Loan API Error */}
      {loansError && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {loansError}
        </div>
      )}

      {/* Loan Records */}
      {loansLoading ? (
        <p className="text-sm text-slate-400">Loading loan records...</p>
      ) : (
        <LoanRecords
          loans={loans}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          pagination={pagination}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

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
