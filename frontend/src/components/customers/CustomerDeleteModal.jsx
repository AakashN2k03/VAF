import { AlertTriangle, Trash2, X, LoaderCircle } from "lucide-react";

function CustomerDeleteModal({
  customer,
  onClose,
  onConfirm,
  loading = false,
  error = "",
}) {
  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h2 className="text-lg font-bold text-[#10182D]">
            Confirm Customer Deletion
          </h2>

          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-slate-100 transition disabled:opacity-50"
          >
            <X size={19} className="text-slate-500" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 shrink-0 rounded-full bg-red-50 flex items-center justify-center">
              <AlertTriangle size={24} className="text-red-600" />
            </div>

            <div>
              <h3 className="font-semibold text-slate-800">
                Are you sure you want to delete this customer?
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                You are about to delete{" "}
                <span className="font-semibold text-slate-800">
                  {customer.name}
                </span>{" "}
                (Card No: {customer.serialNo}).
              </p>
            </div>
          </div>

          {/* Warning */}
          <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm text-amber-800 font-medium">Please note:</p>

            <ul className="mt-2 space-y-2 text-sm text-amber-700 list-disc pl-5">
              <li>
                This customer will no longer appear in the normal customer list.
              </li>
              <li>
                Existing loans, payments and financial history will be
                preserved.
              </li>
            </ul>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              onClick={onConfirm}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} />
                  Confirm Delete
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerDeleteModal;
