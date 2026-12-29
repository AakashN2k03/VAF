import { useMemo, useState } from "react";
import { X, Banknote, Smartphone, LoaderCircle } from "lucide-react";

const LATE_FEE_PER_INSTALLMENT = 20000;
const GPAY_CHARGE = 5000;

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const toPaise = (amount) => Math.round(Number(amount) * 100);

const toAmount = (paise) => Number((paise / 100).toFixed(2));

// Get today's date in local time without UTC conversion.
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function CollectModal({ customer, onClose, onConfirm, loading = false }) {
  const pendingInstallments = customer.pendingInstallments || [];

  const [installmentCount, setInstallmentCount] = useState(
    pendingInstallments.length > 0 ? "1" : "",
  );

  const [paymentMode, setPaymentMode] = useState("CASH");

  const [paymentDate, setPaymentDate] = useState(getTodayDate);

  const todayDate = getTodayDate();

  // Calculate payment breakdown for the selected instalments.
  const paymentSummary = useMemo(() => {
    const count = Number(installmentCount);

    if (
      !Number.isInteger(count) ||
      count <= 0 ||
      count > pendingInstallments.length
    ) {
      return null;
    }

    const selectedInstallments = pendingInstallments.slice(0, count);

    let principalPaise = 0;
    let lateFeePaise = 0;

    for (const installment of selectedInstallments) {
      principalPaise += toPaise(installment.amountDue);

      const dueDate = new Date(installment.dueDate).toISOString().slice(0, 10);

      const existingLateFeePaise = toPaise(installment.lateFee || 0);

      // A late fee applies only when payment is after the due date.
      const calculatedLateFeePaise =
        paymentDate > dueDate ? LATE_FEE_PER_INSTALLMENT : 0;

      // Never reduce an already assessed fee.
      lateFeePaise += Math.max(existingLateFeePaise, calculatedLateFeePaise);
    }

    const onlineChargePaise = paymentMode === "GPAY" ? GPAY_CHARGE : 0;

    const totalPaise = principalPaise + lateFeePaise + onlineChargePaise;

    return {
      selectedInstallments,
      principalPaise,
      lateFeePaise,
      onlineChargePaise,
      totalPaise,
    };
  }, [installmentCount, pendingInstallments, paymentDate, paymentMode]);

  const isValidPayment =
    paymentSummary !== null &&
    paymentDate !== "" &&
    paymentDate <= todayDate &&
    paymentSummary.totalPaise > 0 &&
    toAmount(paymentSummary.totalPaise) <=
      Number(customer.remainingBalance) +
        toAmount(paymentSummary.lateFeePaise) +
        toAmount(paymentSummary.onlineChargePaise);

  const handleSubmit = () => {
    if (!isValidPayment || loading) return;

    onConfirm(customer, {
      amountPaid: toAmount(paymentSummary.totalPaise),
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
              Select the instalments being paid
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

          {/* Pending Instalments */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Number of instalments to collect
            </label>

            <select
              value={installmentCount}
              disabled={loading || pendingInstallments.length === 0}
              onChange={(event) => setInstallmentCount(event.target.value)}
              className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#0D7C72] disabled:bg-slate-100"
            >
              {pendingInstallments.length === 0 ? (
                <option value="">No pending instalments</option>
              ) : (
                pendingInstallments.map((installment, index) => (
                  <option key={installment.id} value={String(index + 1)}>
                    {index + 1} instalment
                    {index === 0 ? "" : "s"} (up to #{installment.installmentNo}
                    )
                  </option>
                ))
              )}
            </select>

            <p className="text-xs text-slate-400 mt-2">
              Instalments are settled consecutively, starting with the oldest
              pending instalment.
            </p>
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
              max={todayDate}
              disabled={loading}
              onChange={(event) => setPaymentDate(event.target.value)}
              className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#0D7C72] disabled:bg-slate-100"
            />
          </div>

          {/* Payment Summary */}
          {paymentSummary && (
            <div className="border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-semibold text-slate-700">
                Payment breakdown
              </h4>

              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Instalment amount</span>
                <span className="font-medium text-slate-800">
                  {formatCurrency(toAmount(paymentSummary.principalPaise))}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Late fees</span>
                <span className="font-medium text-slate-800">
                  {formatCurrency(toAmount(paymentSummary.lateFeePaise))}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-500">GPay charge</span>
                <span className="font-medium text-slate-800">
                  {formatCurrency(toAmount(paymentSummary.onlineChargePaise))}
                </span>
              </div>

              <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-700">
                  Total amount
                </span>

                <span className="text-xl font-bold text-[#0D7C72]">
                  {formatCurrency(toAmount(paymentSummary.totalPaise))}
                </span>
              </div>
            </div>
          )}

          {!paymentSummary && (
            <p className="text-sm text-red-500">
              No pending instalments are available for this loan.
            </p>
          )}

          {/* Submit */}
          <button
            type="button"
            disabled={!isValidPayment || loading}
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
