import { useEffect, useState } from "react";
import api from "../../services/api";

function PendingCustomers({ search = "" }) {
  const [pendingData, setPendingData] = useState({
    overdue: [],
    currentUpcoming: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch pending customers from backend
  useEffect(() => {
    const fetchPendingCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/dashboard/pending-customers");

        if (response.data.success) {
          setPendingData(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch pending customers:", error);
        setError("Failed to load pending customers.");
      } finally {
        setLoading(false);
      }
    };

    fetchPendingCustomers();
  }, []);

  // Search filter
  const filterCustomers = (customers) => {
    return customers.filter((customer) =>
      `${customer.customerName} ${customer.customerId} ${customer.loanNo}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  };

  const overdueCustomers = filterCustomers(pendingData.overdue);
  const upcomingCustomers = filterCustomers(pendingData.currentUpcoming);

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  // Reusable customer list
  const renderCustomers = (customers, type) => {
    if (customers.length === 0) {
      return (
        <p className="text-sm text-slate-400 text-center py-6">
          No customers found.
        </p>
      );
    }

    return (
      <div className="space-y-4">
        {customers.map((customer, index) => (
          <div
            key={`${customer.loanId}-${customer.installmentNumber}-${index}`}
            className="flex justify-between items-center gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {customer.customerName}
              </p>

              <p className="text-xs text-slate-400 mt-1">
                {customer.loanNo} · {customer.collectionDay}
              </p>

              <p className="text-xs text-slate-400 mt-1">
                Instalment {customer.installmentNumber} ·{" "}
                {formatDate(customer.dueDate)}
              </p>
            </div>

            <div className="text-right shrink-0">
              <p className="text-sm font-semibold">
                {formatCurrency(customer.amountDue)}
              </p>

              <span
                className={`inline-block text-xs px-3 py-1 rounded-full mt-1 ${
                  type === "overdue"
                    ? "bg-red-50 text-red-600"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {type === "overdue" ? "Overdue" : "Upcoming"}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <p className="text-sm text-slate-400 text-center py-8">
          Loading pending customers...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <p className="text-sm text-red-500 text-center py-8">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <h3 className="font-semibold text-lg mb-6">Pending customers</h3>

      {/* Overdue Collections */}
      <div className="mb-7">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-red-600">
            Overdue collections
          </h4>

          <span className="text-xs text-slate-400">
            {overdueCustomers.length} records
          </span>
        </div>

        {renderCustomers(overdueCustomers, "overdue")}
      </div>

      <div className="border-t border-slate-100 my-6" />

      {/* Current / Upcoming Collections */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-amber-700">
            Current / Upcoming collections
          </h4>

          <span className="text-xs text-slate-400">
            {upcomingCustomers.length} records
          </span>
        </div>

        {renderCustomers(upcomingCustomers, "upcoming")}
      </div>
    </div>
  );
}

export default PendingCustomers;
