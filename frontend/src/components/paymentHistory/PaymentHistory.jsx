import { useCallback, useEffect, useState } from "react";
import { Search, CalendarDays, ReceiptText, X } from "lucide-react";

import api from "../../services/api.js";

function PaymentHistory() {
  // ==============================
  // FILTER STATES
  // ==============================

  const [search, setSearch] = useState("");
  const [paymentMode, setPaymentMode] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // ==============================
  // PAYMENT DATA STATES
  // ==============================

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==============================
  // PAGINATION STATES
  // ==============================

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
  });

  // ==============================
  // GLOBAL SUMMARY STATE
  // ==============================

  const [summary, setSummary] = useState({
    totalTransactions: 0,
    totalCollected: 0,
    totalPrincipalCollected: 0,
    totalLateFeesCollected: 0,
    totalOnlineCharges: 0,
  });

  // ==============================
  // FETCH PAYMENT HISTORY
  // ==============================

  const fetchPaymentHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/payment-history", {
        params: {
          page,
          limit: pageSize,
          search,
          paymentMode,
          fromDate,
          toDate,
        },
      });

      setPayments(response.data.data || []);

      setPagination(
        response.data.pagination || {
          currentPage: 1,
          pageSize: 10,
          totalRecords: 0,
          totalPages: 0,
        },
      );

      setSummary(
        response.data.summary || {
          totalTransactions: 0,
          totalCollected: 0,
          totalPrincipalCollected: 0,
          totalLateFeesCollected: 0,
          totalOnlineCharges: 0,
        },
      );
    } catch (error) {
      console.error("Error fetching payment history:", error);

      setError(
        error.response?.data?.message || "Failed to fetch payment history.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, paymentMode, fromDate, toDate]);

  // Fetch whenever pagination or filters change
  useEffect(() => {
    fetchPaymentHistory();
  }, [fetchPaymentHistory]);

  // ==============================
  // FILTER HANDLERS
  // ==============================

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handlePaymentModeChange = (e) => {
    setPaymentMode(e.target.value);
    setPage(1);
  };

  const handleFromDateChange = (e) => {
    setFromDate(e.target.value);
    setPage(1);
  };

  const handleToDateChange = (e) => {
    setToDate(e.target.value);
    setPage(1);
  };

  // ==============================
  // CLEAR FILTERS
  // ==============================

  const clearFilters = () => {
    setSearch("");
    setPaymentMode("ALL");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    paymentMode !== "ALL" ||
    fromDate !== "" ||
    toDate !== "";

  // ==============================
  // SUMMARY CALCULATIONS
  // ==============================

  const totalTransactions = Number(summary.totalTransactions || 0);
  const totalCollected = Number(summary.totalCollected || 0);
  const totalPrincipalCollected = Number(summary.totalPrincipalCollected || 0);
  const totalLateFeesCollected = Number(summary.totalLateFeesCollected || 0);
  const totalOnlineCharges = Number(summary.totalOnlineCharges || 0);

  // ==============================
  // FORMAT CURRENCY
  // ==============================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // ==============================
  // FORMAT DATE
  // ==============================

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  // ==============================
  // PAGINATION DETAILS
  // ==============================

  const startRecord =
    pagination.totalRecords === 0 ? 0 : (page - 1) * pageSize + 1;

  const endRecord = Math.min(page * pageSize, pagination.totalRecords);

  // ==============================
  // COMPONENT UI
  // ==============================

  return (
    <div className="space-y-6">
      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Transactions */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm text-slate-500">Total Transactions</p>

          <h2 className="text-2xl font-bold text-[#10182D] mt-2">
            {totalTransactions}
          </h2>

          <p className="text-xs text-slate-400 mt-2">All recorded payments</p>
        </div>

        {/* Total Collected */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm text-slate-500">Total Collected</p>

          <h2 className="text-2xl font-bold text-[#10182D] mt-2">
            {formatCurrency(totalCollected)}
          </h2>

          <p className="text-xs text-slate-400 mt-2">Total money received</p>
        </div>

        {/* Principal Collected */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm text-slate-500">Principal Collected</p>

          <h2 className="text-2xl font-bold text-[#10182D] mt-2">
            {formatCurrency(totalPrincipalCollected)}
          </h2>

          <p className="text-xs text-slate-400 mt-2">
            Instalment principal received
          </p>
        </div>

        {/* Late Fees */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm text-slate-500">Late Fees Collected</p>

          <h2 className="text-2xl font-bold text-[#10182D] mt-2">
            {formatCurrency(totalLateFeesCollected)}
          </h2>

          <p className="text-xs text-slate-400 mt-2">Late fees received</p>
        </div>

        {/* Online Charges */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm text-slate-500">Online Charges</p>

          <h2 className="text-2xl font-bold text-[#10182D] mt-2">
            {formatCurrency(totalOnlineCharges)}
          </h2>

          <p className="text-xs text-slate-400 mt-2">GPay charges received</p>
        </div>
      </div>

      {/* PAYMENT HISTORY SECTION */}

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-semibold text-lg">All Payment Transactions</h3>

            <p className="text-sm text-slate-400 mt-1">
              View and manage all customer payments
            </p>
          </div>
        </div>

        {/* FILTER BAR */}

        <div className="flex flex-wrap items-center gap-2 mb-5">
          {/* SEARCH */}

          <div className="relative flex items-center gap-2 h-9 w-full sm:w-64 px-3 rounded-lg bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-[#10182D] transition-colors">
            <Search size={15} className="text-slate-400 shrink-0" />

            <input
              type="text"
              placeholder="Search customer, serial no. or loan"
              aria-label="Search customer, serial number or loan"
              value={search}
              onChange={handleSearchChange}
              className="w-full min-w-0 bg-transparent outline-none text-sm placeholder:text-slate-400 pr-5"
            />

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-3 text-slate-400 hover:text-slate-700 transition"
                title="Clear search"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* PAYMENT MODE */}

          <select
            value={paymentMode}
            onChange={handlePaymentModeChange}
            aria-label="Payment mode"
            className="h-9 w-full sm:w-32 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 outline-none cursor-pointer focus:bg-white focus:border-[#10182D] transition-colors"
          >
            <option value="ALL">All modes</option>
            <option value="CASH">Cash</option>
            <option value="GPAY">GPay</option>
          </select>

          {/* DATE RANGE */}

          <div className="flex items-center gap-2 h-9 w-full sm:w-auto px-3 rounded-lg bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-[#10182D] transition-colors">
            <CalendarDays size={15} className="text-slate-400 shrink-0" />

            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={handleFromDateChange}
              title="From Date"
              aria-label="From date"
              className="flex-1 sm:flex-none sm:w-32 min-w-0 bg-transparent outline-none text-sm text-slate-700"
            />

            <span className="text-xs text-slate-400">to</span>

            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={handleToDateChange}
              title="To Date"
              aria-label="To date"
              className="flex-1 sm:flex-none sm:w-32 min-w-0 bg-transparent outline-none text-sm text-slate-700"
            />
          </div>

          {/* CLEAR FILTERS */}

          <button
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="flex items-center gap-1 h-9 px-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 disabled:hidden whitespace-nowrap"
          >
            <X size={15} />
            Clear
          </button>
        </div>

        {/* PAYMENT TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Serial No.</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Payment Date</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium text-right">Late Fee</th>
                <th className="px-4 py-3 font-medium text-right">Amount</th>
              </tr>
            </thead>

            <tbody>
              {/* LOADING */}

              {loading && (
                <tr>
                  <td colSpan="6" className="py-14 text-center text-slate-500">
                    Loading payment history...
                  </td>
                </tr>
              )}

              {/* ERROR */}

              {!loading && error && (
                <tr>
                  <td colSpan="6" className="py-14 text-center">
                    <p className="text-red-500 font-medium">{error}</p>

                    <button
                      onClick={fetchPaymentHistory}
                      className="text-sm text-blue-600 mt-3 hover:underline"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              )}

              {/* EMPTY STATE */}

              {!loading && !error && payments.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-14 text-center">
                    <ReceiptText
                      size={35}
                      className="mx-auto text-slate-300 mb-3"
                    />

                    <p className="text-slate-500 font-medium">
                      No matching payment transactions found
                    </p>

                    <p className="text-slate-400 text-xs mt-1">
                      Try changing your search or date filters.
                    </p>
                  </td>
                </tr>
              )}

              {/* PAYMENT RECORDS */}

              {!loading &&
                !error &&
                payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 text-slate-500">
                      {payment.loan?.customer?.serialNo || "-"}
                    </td>

                    <td className="px-4 py-4 font-medium text-[#10182D]">
                      {payment.loan?.customer?.name || "-"}
                    </td>

                    <td className="px-4 py-4 text-slate-500">
                      {formatDate(payment.paymentDate)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          payment.paymentMode === "CASH"
                            ? "bg-green-50 text-green-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {payment.paymentMode === "GPAY" ? "GPay" : "Cash"}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right text-slate-600">
                      {formatCurrency(Number(payment.lateFeePaid || 0))}
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-[#10182D]">
                      {formatCurrency(Number(payment.amountPaid))}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        {!loading && !error && pagination.totalRecords > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              Showing {startRecord} - {endRecord} of {pagination.totalRecords}{" "}
              transactions
            </p>

            <div className="flex items-center gap-3">
              {/* PAGE SIZE */}

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>

              {/* PREVIOUS */}

              <button
                onClick={() => setPage((prev) => prev - 1)}
                disabled={page <= 1}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
              >
                Previous
              </button>

              {/* CURRENT PAGE */}

              <span className="text-sm font-medium text-slate-600 whitespace-nowrap">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              {/* NEXT */}

              <button
                onClick={() => setPage((prev) => prev + 1)}
                disabled={page >= pagination.totalPages}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PaymentHistory;
