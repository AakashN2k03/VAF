import { useEffect, useState } from "react";
import { X, Search, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../../services/api";

function PendingCustomersModal({ type, onClose }) {
  const [modalType, setModalType] = useState(type);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);

  const pageLimit = 10;

  useEffect(() => {
    let isActive = true;

    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          "/api/dashboard/pending-customers/list",
          {
            params: {
              type: modalType,
              page: currentPage,
              limit: pageLimit,
              search: search.trim(),
            },
          },
        );

        if (!isActive) return;

        if (response.data.success) {
          const result = response.data.data;

          setCustomers(result.customers || []);
          setTotalPages(result.pagination.totalPages);
          setTotalRecords(result.pagination.totalRecords);
        }
      } catch (error) {
        if (!isActive) return;

        console.error("Failed to fetch pending customers:", error);
        setError("Failed to load customers. Please try again.");
        setCustomers([]);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchCustomers, 300);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [modalType, currentPage, search]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  const changeTab = (type) => {
    setModalType(type);
    setCurrentPage(1);
    setSearch("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-xl flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Pending customers
            </h3>

            <p className="text-xs text-slate-400 mt-1">
              View all pending instalments
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 px-5 border-b border-slate-100">
          <button
            onClick={() => changeTab("overdue")}
            className={`py-3 text-sm font-medium border-b-2 ${
              modalType === "overdue"
                ? "border-red-500 text-red-600"
                : "border-transparent text-slate-500"
            }`}
          >
            Overdue
          </button>

          <button
            onClick={() => changeTab("upcoming")}
            className={`py-3 text-sm font-medium border-b-2 ${
              modalType === "upcoming"
                ? "border-amber-500 text-amber-700"
                : "border-transparent text-slate-500"
            }`}
          >
            Upcoming
          </button>
        </div>

        {/* Search */}
        <div className="p-5 pb-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search customer, ID or loan number..."
              className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-400"
            />
          </div>

          <p className="text-xs text-slate-400 mt-3">
            {totalRecords} records found
          </p>
        </div>

        {/* Customer List */}
        <div className="px-5 overflow-y-auto flex-1 min-h-0">
          {loading ? (
            <p className="text-sm text-slate-400 text-center py-12">
              Loading customers...
            </p>
          ) : error ? (
            <p className="text-sm text-red-500 text-center py-12">{error}</p>
          ) : customers.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">
              No customers found.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {customers.map((customer) => (
                <div
                  key={customer.installmentId}
                  className="flex justify-between items-center gap-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {customer.customerName}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      Customer ID: {customer.customerId} · {customer.loanNo}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      {customer.collectionDay} · Instalment{" "}
                      {customer.installmentNumber}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      Due date: {formatDate(customer.dueDate)}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {formatCurrency(customer.totalDue)}
                    </p>

                    {customer.lateFee > 0 && (
                      <p className="text-xs text-red-500 mt-1">
                        Late fee: {formatCurrency(customer.lateFee)}
                      </p>
                    )}

                    <span
                      className={`inline-block text-xs px-3 py-1 rounded-full mt-2 ${
                        modalType === "overdue"
                          ? "bg-red-50 text-red-600"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {modalType === "overdue" ? "Overdue" : "Upcoming"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between gap-3 p-5 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Page {currentPage} of {Math.max(totalPages, 1)}
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage <= 1 || loading}
              className="flex items-center gap-1 px-3 py-2 text-xs border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={
                currentPage >= totalPages || totalPages === 0 || loading
              }
              className="flex items-center gap-1 px-3 py-2 text-xs border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PendingCustomersModal;
