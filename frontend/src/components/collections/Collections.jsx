import { useEffect, useState } from "react";

import api from "../../services/api";

import CollectionDayTabs from "./CollectionDayTabs";
import CollectionSummaryCards from "./CollectionSummaryCards";
import CollectionFilters from "./CollectionFilters";
import CollectionRecords from "./CollectionRecords";
import CollectModal from "./CollectModal";

function Collections() {
  const [customers, setCustomers] = useState([]);

  const [day, setDay] = useState("Monday");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [pagination, setPagination] = useState({
    totalRecords: 0,
    currentPage: 1,
    pageSize: 10,
    totalPages: 0,
  });

  const [summary, setSummary] = useState({
    totalCustomers: 0,
    collectedAmount: 0,
    pendingAmount: 0,
  });

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Debounce search input by 300ms.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Fetch collections from the backend.
  const fetchCollections = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/collections", {
        params: {
          day: day.toUpperCase(),
          page: currentPage,
          limit: pageSize,
          search: debouncedQuery,
          status: filter.toUpperCase(),
        },
      });

      setCustomers(response.data.data);
      setPagination(response.data.pagination);
      setSummary(response.data.summary);
    } catch (error) {
      console.error("Failed to fetch collections:", error);

      setError(
        error.response?.data?.message || "Failed to fetch collection records",
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch whenever search, filter, day or pagination changes.
  useEffect(() => {
    fetchCollections();
  }, [day, currentPage, pageSize, debouncedQuery, filter]);

  // Record payment.
  const confirmPayment = async (loan, details) => {
    try {
      setPaymentLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        `/api/collections/${loan.loanId}/payments`,
        {
          amountPaid: Number(details.amountPaid),
          paymentMode: details.paymentMode,
          paymentDate: details.paymentDate,
        },
      );

      setSuccess(response.data.message || "Payment recorded successfully");

      setSelectedCustomer(null);

      await fetchCollections();
    } catch (error) {
      console.error("Failed to record payment:", error);

      setError(error.response?.data?.message || "Failed to record payment");
    } finally {
      setPaymentLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <CollectionDayTabs
        day={day}
        setDay={(newDay) => {
          setDay(newDay);
          setCurrentPage(1);
        }}
      />

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-4 text-sm">
          {success}
        </div>
      )}

      <CollectionSummaryCards
        totalCustomers={summary.totalCustomers}
        collectedAmount={summary.collectedAmount}
        pendingAmount={summary.pendingAmount}
      />

      <CollectionFilters
        query={query}
        setQuery={setQuery}
        filter={filter}
        setFilter={(newFilter) => {
          setFilter(newFilter);
          setCurrentPage(1);
        }}
      />

      {loading && (
        <div className="text-center py-10 text-slate-500">
          Loading collections...
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && customers.length === 0 && (
        <div className="text-center py-10 text-slate-500">
          {debouncedQuery || filter !== "All"
            ? "No matching collection records found."
            : `No active loan records found for ${day}.`}
        </div>
      )}

      {!loading && !error && customers.length > 0 && (
        <CollectionRecords
          customers={customers}
          onCollect={setSelectedCustomer}
          pagination={pagination}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(Number(size));
            setCurrentPage(1);
          }}
        />
      )}

      {selectedCustomer && (
        <CollectModal
          customer={{
            id: selectedCustomer.customer.id,
            card: selectedCustomer.customer.serialNo,
            name: selectedCustomer.customer.name,
            phone: selectedCustomer.customer.phone,
            loanId: selectedCustomer.loanId,
            loanNo: selectedCustomer.loanNo,
            weeklyAmount: selectedCustomer.weeklyAmount,
            totalPaid: selectedCustomer.totalPaid,
            remainingBalance: selectedCustomer.remainingBalance,
            pendingInstallments: selectedCustomer.pendingInstallments || [],
          }}
          onClose={() => {
            if (!paymentLoading) {
              setSelectedCustomer(null);
            }
          }}
          onConfirm={confirmPayment}
          loading={paymentLoading}
        />
      )}
    </div>
  );
}

export default Collections;
