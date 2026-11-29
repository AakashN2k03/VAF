import { useEffect, useMemo, useState } from "react";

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
  const [filter, setFilter] = useState("All");

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch collections
  const fetchCollections = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/collections", {
        params: {
          day: day.toUpperCase(),
        },
      });

      setCustomers(response.data.data);
    } catch (error) {
      console.error("Failed to fetch collections:", error);

      setError(
        error.response?.data?.message || "Failed to fetch collection records",
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch whenever collection day changes
  useEffect(() => {
    fetchCollections();
  }, [day]);

  // Search and filter
  const filteredCustomers = useMemo(() => {
    return customers.filter((loan) => {
      const matchesQuery = `
        ${loan.customer.name}
        ${loan.customer.phone}
        ${loan.customer.serialNo}
        ${loan.loanNo}
      `
        .toLowerCase()
        .includes(query.trim().toLowerCase());

      const matchesStatus = filter === "All";

      return matchesQuery && matchesStatus;
    });
  }, [customers, query, filter]);

  // Summary calculations
  const collectedAmount = customers.reduce(
    (total, loan) => total + Number(loan.totalPaid),
    0,
  );

  const pendingAmount = customers.reduce(
    (total, loan) => total + Number(loan.remainingBalance),
    0,
  );

  // Record payment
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

      // Close modal
      setSelectedCustomer(null);

      // Refresh collection records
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
      {/* Collection Day Tabs */}
      <CollectionDayTabs day={day} setDay={setDay} />

      {/* Success Message */}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-4 text-sm">
          {success}
        </div>
      )}

      {/* Summary Cards */}
      <CollectionSummaryCards
        totalCustomers={customers.length}
        collectedAmount={collectedAmount}
        pendingAmount={pendingAmount}
      />

      {/* Search and Filters */}
      <CollectionFilters
        query={query}
        setQuery={setQuery}
        filter={filter}
        setFilter={setFilter}
      />

      {/* Loading */}
      {loading && (
        <div className="text-center py-10 text-slate-500">
          Loading collections...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && customers.length === 0 && (
        <div className="text-center py-10 text-slate-500">
          No active loan records found for {day}.
        </div>
      )}

      {/* Collection Records */}
      {!loading && !error && customers.length > 0 && (
        <CollectionRecords
          customers={filteredCustomers}
          onCollect={setSelectedCustomer}
        />
      )}

      {/* Collect Modal */}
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
