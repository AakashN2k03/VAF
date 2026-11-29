import { useState } from "react";
import { X, Banknote, Smartphone, LoaderCircle } from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

function CollectModal({ customer, onClose, onConfirm, loading = false }) {
  const [amount, setAmount] = useState(String(customer.weeklyAmount || ""));

  const [paymentMode, setPaymentMode] = useState("CASH");

  const [paymentDate, setPaymentDate] = useState(
    new Date().toLocaleDateString("en-CA"),
  );

  const numericAmount = Number(amount);

  const isValidAmount =
    amount.trim() !== "" &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <= Number(customer.remainingBalance);

  const handleSubmit = () => {
    if (!isValidAmount || !paymentDate || loading) return;

    onConfirm(customer, {
      amountPaid: numericAmount,
      paymentMode,
      paymentDate,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-900/40 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => !loading && onClose()}
    >
      <div
        className="bg-white w-full sm:max-w-md max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Record Payment
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Enter the payment received from the customer
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-5 overflow-y-auto min-h-0">
          {/* Customer Details */}
          <div className="bg-slate-50 rounded-xl p-4 text-sm space-y-3">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Customer</span>
              <b className="text-slate-800">{customer.name}</b>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Card number</span>
              <b className="text-slate-800">{customer.card}</b>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Loan number</span>
              <b className="text-slate-800">{customer.loanNo}</b>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Weekly amount</span>
              <b className="text-slate-800">
                {formatCurrency(customer.weeklyAmount)}
              </b>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Remaining balance</span>
              <b className="text-amber-600">
                {formatCurrency(customer.remainingBalance)}
              </b>
            </div>
          </div>

          {/* Amount Received */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Amount received (₹)
            </label>

            <input
              type="number"
              min="0.01"
              max={customer.remainingBalance}
              step="0.01"
              value={amount}
              disabled={loading}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter amount received"
              className="w-full border border-slate-300 rounded-xl px-4 py-3 text-lg font-semibold outline-none focus:border-[#0D7C72] disabled:bg-slate-100"
            />

            {amount.trim() !== "" && !isValidAmount && (
              <p className="text-xs text-red-500 mt-1">
                Enter an amount greater than zero and not exceeding the
                remaining balance.
              </p>
            )}
          </div>

          {/* Payment Mode */}
          <div>
            <p className="text-sm font-medium text-slate-600 mb-2">
              Payment method
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => setPaymentMode("CASH")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium ${
                  paymentMode === "CASH"
                    ? "border-[#0D7C72] bg-[#EAF8F5] text-[#08796F]"
                    : "border-slate-300 text-slate-600"
                }`}
              >
                <Banknote size={18} />
                Cash
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => setPaymentMode("GPAY")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium ${
                  paymentMode === "GPAY"
                    ? "border-[#0D7C72] bg-[#EAF8F5] text-[#08796F]"
                    : "border-slate-300 text-slate-600"
                }`}
              >
                <Smartphone size={18} />
                GPay
              </button>
            </div>
          </div>

          {/* Payment Date */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Payment date
            </label>

            <input
              type="date"
              value={paymentDate}
              max={new Date().toLocaleDateString("en-CA")}
              disabled={loading}
              onChange={(event) => setPaymentDate(event.target.value)}
              className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#0D7C72] disabled:bg-slate-100"
            />
          </div>

          {/* Payment Summary */}
          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Amount received</p>

                <p className="text-xs text-slate-400 mt-1">
                  {paymentMode === "CASH" ? "Cash payment" : "GPay payment"}
                </p>
              </div>

              <p className="text-2xl font-semibold text-[#0D7C72]">
                {formatCurrency(isValidAmount ? numericAmount : 0)}
              </p>
            </div>
          </div>

          {/* Submit */}
          <button
            type="button"
            disabled={!isValidAmount || !paymentDate || loading}
            onClick={handleSubmit}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0D7C72] hover:bg-[#09665E] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Recording Payment...
              </>
            ) : (
              "Record Payment"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CollectModal;
