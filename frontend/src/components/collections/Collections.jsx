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
  const [error, setError] = useState("");

  // Fetch collections whenever the selected day changes
  useEffect(() => {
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

    fetchCollections();
  }, [day]);

  // Apply search and status filters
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

      // Status filtering will be implemented after
      // we define weekly installment payment allocation.
      const matchesStatus = filter === "All";

      return matchesQuery && matchesStatus;
    });
  }, [customers, query, filter]);

  // Calculate overall payment summary from API records
  const collectedAmount = customers.reduce(
    (total, loan) => total + loan.totalPaid,
    0,
  );

  const pendingAmount = customers.reduce(
    (total, loan) => total + loan.remainingBalance,
    0,
  );

  // Handle payment modal
  const confirmPayment = (loan, details) => {
    console.log("Loan:", loan);
    console.log("Payment details:", details);

    // POST payment API integration will be added next.
  };

  return (
    <div className="space-y-5">
      {/* Collection Day Tabs */}
      <CollectionDayTabs day={day} setDay={setDay} />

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
          onClose={() => setSelectedCustomer(null)}
          onConfirm={confirmPayment}
        />
      )}
    </div>
  );
}

export default Collections;
