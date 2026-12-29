import { useEffect, useState } from "react";
import api from "../../services/api";
import PendingCustomersModal from "./PendingCustomersModal";

function PendingCustomers({ search = "" }) {
  const [pendingData, setPendingData] = useState({
    overdue: [],
    currentUpcoming: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("overdue");

  // Fetch Dashboard preview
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

  // Filter Dashboard preview
  const filterCustomers = (customers) => {
    return customers.filter((customer) =>
      `${customer.customerName} ${customer.customerId} ${customer.loanNo}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  };

  // Allocate a maximum of four records dynamically
  const getPreviewCustomers = () => {
    const overdue = filterCustomers(pendingData.overdue);
    const upcoming = filterCustomers(pendingData.currentUpcoming);

    // Initially allocate two records to each section
    const overdueCount = Math.min(2, overdue.length);
    const upcomingCount = Math.min(2, upcoming.length);

    let remainingSlots = 4 - overdueCount - upcomingCount;

    // Fill unused slots from whichever section has extra records
    const extraOverdue = overdue.slice(overdueCount);
    const extraUpcoming = upcoming.slice(upcomingCount);

    let displayedOverdue = overdue.slice(0, overdueCount);
    let displayedUpcoming = upcoming.slice(0, upcomingCount);

    const additionalOverdue = Math.min(remainingSlots, extraOverdue.length);

    displayedOverdue = [
      ...displayedOverdue,
      ...extraOverdue.slice(0, additionalOverdue),
    ];

    remainingSlots -= additionalOverdue;

    const additionalUpcoming = Math.min(remainingSlots, extraUpcoming.length);

    displayedUpcoming = [
      ...displayedUpcoming,
      ...extraUpcoming.slice(0, additionalUpcoming),
    ];

    return {
      overdue: displayedOverdue,
      upcoming: displayedUpcoming,
    };
  };

  const previewCustomers = getPreviewCustomers();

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

  // Render customer list
  const renderCustomers = (customers, type) => {
    if (customers.length === 0) {
      return (
        <p className="text-sm text-slate-400 text-center py-6">
          No customers found.
        </p>
      );
    }

    return (
      <div className="space-y-5">
        {customers.map((customer) => (
          <div
            key={customer.installmentId}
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
                {formatCurrency(customer.totalDue)}
              </p>

              {customer.lateFee > 0 && (
                <p className="text-xs text-red-500 mt-1">
                  Includes {formatCurrency(customer.lateFee)} late fee
                </p>
              )}

              <span
                className={`inline-block text-xs px-3 py-1 rounded-full mt-2 ${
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
    <>
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="font-semibold text-lg mb-6">Pending customers</h3>

        {/* Overdue Collections */}
        <div className="mb-7">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-red-600">
              Overdue collections
            </h4>

            <button
              onClick={() => {
                setModalType("overdue");
                setIsModalOpen(true);
              }}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              View All
            </button>
          </div>

          {renderCustomers(previewCustomers.overdue, "overdue")}
        </div>

        <div className="border-t border-slate-100 my-6" />

        {/* Upcoming Collections */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-amber-700">
              Current / Upcoming collections
            </h4>

            <button
              onClick={() => {
                setModalType("upcoming");
                setIsModalOpen(true);
              }}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              View All
            </button>
          </div>

          {renderCustomers(previewCustomers.upcoming, "upcoming")}
        </div>
      </div>

      {/* Separate Modal Component */}
      {isModalOpen && (
        <PendingCustomersModal
          type={modalType}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}

export default PendingCustomers;
