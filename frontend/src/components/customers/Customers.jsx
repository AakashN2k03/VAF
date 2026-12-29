import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  Phone,
  MapPin,
  CalendarDays,
  Hash,
  UserRound,
  RefreshCw,
  CreditCard,
} from "lucide-react";

import api from "../../services/api.js";
import AddCustomerModal from "./AddCustomerModal.jsx";
import CustomerDeleteModal from "./CustomerDeleteModal.jsx";
import CustomerInfo from "./CustomerInfo.jsx";
import CustomerLoanHistory from "./CustomerLoanHistory.jsx";
import CustomerPaymentHistory from "./CustomerPaymentHistory.jsx";

// Format date
const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Format collection day
const formatCollectionDay = (day) => {
  if (!day) return "—";

  return day.charAt(0) + day.slice(1).toLowerCase();
};

// Format currency
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

// Get latest loan
const getLatestLoan = (customer) => {
  return customer.loans?.[0] || null;
};

// Get loan status
const getLoanStatus = (loan) => {
  if (!loan) return "No Loan";

  switch (loan.status) {
    case "ACTIVE":
      return "Active";
    case "COMPLETED":
      return "Closed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Unknown";
  }
};

// Calculate pending amount
const getPendingAmount = (loan) => {
  if (!loan) return 0;

  const totalPaid = (loan.payments || []).reduce(
    (total, payment) => total + Number(payment.amountPaid),
    0,
  );

  return Math.max(0, Number(loan.principalAmount) - totalPaid);
};

// Mask Aadhaar number
const maskAadhar = (aadharNumber) => {
  if (!aadharNumber || aadharNumber.length !== 12) {
    return "Not available";
  }

  return `XXXX-XXXX-${aadharNumber.slice(-4)}`;
};

function Customers() {
  // Customer data
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState("");

  // Server-side pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
  });

  // Selected customer for side panel
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Selected customer for full profile page
  const [viewingCustomer, setViewingCustomer] = useState(null);

  // Selected customer for loan history
  const [loanHistoryCustomer, setLoanHistoryCustomer] = useState(null);

  // Selected customer for payment history
  const [paymentHistoryCustomer, setPaymentHistoryCustomer] = useState(null);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Add/Edit customer modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  // Delete customer modal
  const [deletingCustomer, setDeletingCustomer] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Fetch customers with server-side search and pagination
  const fetchCustomers = async (
    page = currentPage,
    limit = pageSize,
    search = query,
  ) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/customers", {
        params: {
          page,
          limit,
          search: search.trim(),
        },
      });

      setCustomers(response.data.data || []);

      setPagination(
        response.data.pagination || {
          currentPage: 1,
          pageSize: 10,
          totalRecords: 0,
          totalPages: 0,
        },
      );
    } catch (error) {
      setError(error.response?.data?.message || "Failed to fetch customers.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch customers when page, page size, or search changes
  useEffect(() => {
    fetchCustomers(currentPage, pageSize, query);
  }, [currentPage, pageSize, query]);

  // Pagination details
  const startRecord =
    pagination.totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const endRecord = Math.min(currentPage * pageSize, pagination.totalRecords);

  // Open customer side panel
  const handleView = (customer) => {
    setSelectedCustomer(customer);
  };

  // Open full customer profile
  const handleOpenProfile = (customer) => {
    setViewingCustomer(customer);
    setSelectedCustomer(null);
  };

  // Close customer side panel
  const closePanel = () => {
    setSelectedCustomer(null);
  };

  // Return to customer list
  const handleBackToCustomers = () => {
    setViewingCustomer(null);
  };

  // Open customer loan history
  const handleOpenLoanHistory = () => {
    setLoanHistoryCustomer(viewingCustomer);
  };

  // Return from loan history to customer profile
  const handleBackFromLoanHistory = () => {
    setLoanHistoryCustomer(null);
  };

  // Open customer payment history
  const handleOpenPaymentHistory = () => {
    setPaymentHistoryCustomer(viewingCustomer);
  };

  // Return from payment history to customer profile
  const handleBackFromPaymentHistory = () => {
    setPaymentHistoryCustomer(null);
  };

  // Open modal for editing customer
  const handleEdit = (customer) => {
    setSelectedCustomer(null);
    setSuccess("");
    setError("");
    setEditingCustomer(customer);
    setShowAddModal(true);
  };

  // Open modal for adding customer
  const handleOpenAddModal = () => {
    setSuccess("");
    setError("");
    setEditingCustomer(null);
    setShowAddModal(true);
  };

  // Create or update customer
  const handleAddCustomer = async (customerData) => {
    try {
      setError("");
      setSuccess("");

      let response;

      if (editingCustomer) {
        response = await api.put(
          `/api/customers/${editingCustomer.id}`,
          customerData,
        );
      } else {
        response = await api.post("/api/customers", customerData);
      }

      setShowAddModal(false);
      setEditingCustomer(null);

      setSuccess(
        response.data.message ||
          (editingCustomer
            ? "Customer updated successfully."
            : "Customer created successfully."),
      );

      // Refresh the current page with the active search
      await fetchCustomers(currentPage, pageSize, query);
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          (editingCustomer
            ? "Failed to update customer."
            : "Failed to create customer."),
      );
    }
  };

  // Open delete confirmation modal
  const handleOpenDeleteModal = (customer) => {
    setDeleteError("");
    setDeletingCustomer(customer);
  };

  // Close delete confirmation modal
  const handleCloseDeleteModal = () => {
    if (deleteLoading) return;

    setDeletingCustomer(null);
    setDeleteError("");
  };

  // Delete customer after confirmation
  const handleDeleteCustomer = async () => {
    if (!deletingCustomer || deleteLoading) return;

    try {
      setDeleteLoading(true);
      setDeleteError("");
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/api/customers/${deletingCustomer.id}`,
      );

      setDeletingCustomer(null);

      if (selectedCustomer?.id === deletingCustomer.id) {
        setSelectedCustomer(null);
      }

      if (viewingCustomer?.id === deletingCustomer.id) {
        setViewingCustomer(null);
      }

      setSuccess(response.data.message || "Customer deleted successfully.");

      // Refresh current page, or previous page if it becomes empty
      const nextTotalRecords = pagination.totalRecords - 1;
      const nextTotalPages = Math.ceil(nextTotalRecords / pageSize);

      const targetPage =
        currentPage > nextTotalPages && nextTotalPages > 0
          ? nextTotalPages
          : currentPage;

      if (targetPage !== currentPage) {
        setCurrentPage(targetPage);
      } else {
        await fetchCustomers(targetPage, pageSize, query);
      }
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || "Failed to delete customer.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  // Show customer payment history
  if (paymentHistoryCustomer) {
    return (
      <CustomerPaymentHistory
        customer={paymentHistoryCustomer}
        onBack={handleBackFromPaymentHistory}
      />
    );
  }

  // Show customer loan history
  if (loanHistoryCustomer) {
    return (
      <CustomerLoanHistory
        customer={loanHistoryCustomer}
        onBack={handleBackFromLoanHistory}
      />
    );
  }

  // Show full customer profile
  if (viewingCustomer) {
    return (
      <CustomerInfo
        customer={viewingCustomer}
        onBack={handleBackToCustomers}
        onLoanHistory={handleOpenLoanHistory}
        onPaymentHistory={handleOpenPaymentHistory}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Search + Add Customer */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 h-12">
          <Search size={19} className="text-slate-400 shrink-0" />

          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by name, phone or card number"
            className="w-full outline-none text-sm bg-transparent placeholder:text-slate-400 pr-7"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCurrentPage(1);
              }}
              className="absolute right-4 text-slate-400 hover:text-slate-700 transition"
              title="Clear search"
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] text-white px-5 h-12 rounded-xl text-sm font-semibold transition"
        >
          <Plus size={19} />
          Add Customer
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-4 text-sm">
          <span>{success}</span>

          <button
            onClick={() => setSuccess("")}
            className="p-1 hover:bg-emerald-100 rounded-lg"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Customer Count + Refresh */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {query.trim() ? "Matching Customers: " : "Total Customers: "}
          <span className="font-semibold text-slate-800">
            {pagination.totalRecords}
          </span>
        </p>

        <button
          onClick={() => fetchCustomers(currentPage, pageSize, query)}
          disabled={loading}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-[#0D7C72] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Customer Table + Pagination Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[950px]">
            <thead>
              <tr className="text-sm text-slate-500 border-b border-slate-100">
                <th className="px-5 py-4 font-medium">Card No.</th>
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Phone</th>
                <th className="px-5 py-4 font-medium">Collection Day</th>
                <th className="px-5 py-4 font-medium">Loan</th>
                <th className="px-5 py-4 font-medium">Pending Amount</th>
                <th className="px-5 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length > 0 ? (
                customers.map((customer) => {
                  const latestLoan = getLatestLoan(customer);
                  const loanStatus = getLoanStatus(latestLoan);
                  const pendingAmount = getPendingAmount(latestLoan);

                  const statusStyles = {
                    Active: "bg-emerald-50 text-emerald-700",
                    Closed: "bg-slate-100 text-slate-600",
                    Cancelled: "bg-red-50 text-red-600",
                    "No Loan": "bg-slate-100 text-slate-400",
                    Unknown: "bg-amber-50 text-amber-700",
                  };

                  return (
                    <tr
                      key={customer.id}
                      onClick={() => handleView(customer)}
                      className="text-sm hover:bg-slate-50 cursor-pointer transition"
                    >
                      <td className="px-5 py-4 text-slate-600">
                        {customer.serialNo}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {customer.name}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-600">
                            {customer.phone}
                          </span>

                          {customer.phone && (
                            <a
                              href={`tel:${customer.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              title={`Call ${customer.name}`}
                              aria-label={`Call ${customer.name}`}
                              className="p-2 rounded-lg text-[#0D7C72] hover:bg-emerald-50 transition"
                            >
                              <Phone size={16} />
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatCollectionDay(customer.collectionDay)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            statusStyles[loanStatus] || statusStyles.Unknown
                          }`}
                        >
                          {loanStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-800">
                        {formatCurrency(pendingAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenProfile(customer);
                            }}
                            className="flex items-center gap-2 border border-slate-300 hover:bg-slate-50 rounded-lg px-3 py-2 text-sm font-medium transition"
                          >
                            <Eye size={16} />
                            View
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(customer);
                            }}
                            className="flex items-center gap-2 border border-slate-300 hover:bg-slate-50 rounded-lg px-3 py-2 text-sm font-medium transition"
                          >
                            <Pencil size={16} />
                            Edit
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenDeleteModal(customer);
                            }}
                            className="flex items-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg px-3 py-2 text-sm font-medium transition"
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center text-sm text-slate-400 py-12"
                  >
                    {query.trim()
                      ? "No customers match your search."
                      : "No customers found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls - Inside the white card */}
        {!loading && !error && pagination.totalRecords > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-slate-100 bg-white">
            {/* RECORD COUNT */}
            <p className="text-sm text-slate-500">
              Showing {startRecord} - {endRecord} of {pagination.totalRecords}{" "}
              customers
            </p>

            {/* PAGINATION ACTIONS */}
            <div className="flex items-center gap-3">
              {/* PAGE SIZE */}
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer focus:border-[#10182D]"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>

              {/* PREVIOUS BUTTON */}
              <button
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage <= 1 || loading}
                className="px-3 py-2 border border-slate-200 bg-white rounded-lg text-sm text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition"
              >
                Previous
              </button>

              {/* CURRENT PAGE */}
              <span className="text-sm font-medium text-slate-600 whitespace-nowrap">
                Page{" "}
                {pagination.totalRecords === 0 ? 0 : pagination.currentPage} of{" "}
                {pagination.totalPages}
              </span>

              {/* NEXT BUTTON */}
              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage >= pagination.totalPages || loading}
                className="px-3 py-2 border border-slate-200 bg-white rounded-lg text-sm text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Customer Details Side Panel */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={closePanel}
          />

          <div className="relative w-full sm:max-w-md bg-white h-full shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                  Customer Details
                </p>

                <h2 className="text-xl font-bold text-[#10182D] mt-1">
                  {selectedCustomer.name}
                </h2>
              </div>

              <button
                onClick={closePanel}
                className="p-2 rounded-lg hover:bg-slate-100 transition"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-[#F0F9F7] rounded-2xl p-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-[#0D7C72] text-white flex items-center justify-center">
                    <UserRound size={28} />
                  </div>

                  <div>
                    <h3 className="font-bold text-lg text-[#10182D]">
                      {selectedCustomer.name}
                    </h3>

                    <p className="text-sm text-[#0D7C72] font-medium">
                      {selectedCustomer.serialNo}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-[#10182D] mb-4">
                  Personal Information
                </h3>

                <div className="space-y-5">
                  <div className="flex gap-3">
                    <Phone size={19} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Phone Number</p>
                      <p className="text-sm font-medium text-slate-800 mt-1">
                        {selectedCustomer.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Phone size={19} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Alternate Phone</p>
                      <p className="text-sm font-medium text-slate-800 mt-1">
                        {selectedCustomer.alternatePhone || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <CreditCard size={19} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Aadhaar Number</p>
                      <p className="text-sm font-medium text-slate-800 mt-1">
                        {maskAadhar(selectedCustomer.aadharNumber)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <MapPin size={19} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Address</p>
                      <p className="text-sm font-medium text-slate-800 mt-1">
                        {selectedCustomer.address || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <CalendarDays size={19} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Collection Day</p>
                      <p className="text-sm font-medium text-slate-800 mt-1">
                        {formatCollectionDay(selectedCustomer.collectionDay)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Hash size={19} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Customer ID</p>
                      <p className="text-sm font-medium text-slate-800 mt-1">
                        {selectedCustomer.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <CalendarDays size={19} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Customer Since</p>
                      <p className="text-sm font-medium text-slate-800 mt-1">
                        {formatDate(selectedCustomer.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-100">
                <button
                  onClick={() => handleEdit(selectedCustomer)}
                  className="w-full flex items-center justify-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] text-white rounded-xl py-3 font-semibold text-sm transition"
                >
                  <Pencil size={17} />
                  Edit Customer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      {showAddModal && (
        <AddCustomerModal
          editingCustomer={editingCustomer}
          onClose={() => {
            setShowAddModal(false);
            setEditingCustomer(null);
          }}
          onSubmit={handleAddCustomer}
        />
      )}

      {/* Delete Customer Confirmation Modal */}
      {deletingCustomer && (
        <CustomerDeleteModal
          customer={deletingCustomer}
          onClose={handleCloseDeleteModal}
          onConfirm={handleDeleteCustomer}
          loading={deleteLoading}
          error={deleteError}
        />
      )}
    </div>
  );
}

export default Customers;
