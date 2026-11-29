import { useState } from "react";
import { X, Wallet, IndianRupee } from "lucide-react";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function NewLoanModal({
  customers = [],
  loanAmount = 10000,
  upfrontInterest = 2000,
  weeks = 10,
  onClose,
  onCreate,
}) {
  const [customerId, setCustomerId] = useState("");

  const customerReceives = loanAmount - upfrontInterest;
  const weeklyAmount = loanAmount / weeks;

  const handleSubmit = () => {
    if (!customerId) return;

    onCreate({
      customerId: Number(customerId),
      loanAmount,
      upfrontInterest,
      weeks,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-[640px] overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
              <Wallet size={22} className="text-teal-700" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">New Loan</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Create a new customer loan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={21} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6">
          {/* Customer Selection */}
          <div>
            <label
              htmlFor="customer"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Select Customer
            </label>

            <select
              id="customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            >
              <option value="">Choose a customer</option>

              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} - {customer.serialNo}
                </option>
              ))}
            </select>

            {customers.length === 0 && (
              <p className="mt-2 text-xs text-amber-600">
                No customers available.
              </p>
            )}
          </div>

          {/* Loan Summary */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h3 className="mb-4 text-sm font-bold text-slate-800">
              Loan Summary
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Loan Amount</span>

                <span className="font-semibold text-slate-800">
                  {formatINR(loanAmount)}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Upfront Interest</span>

                <span className="font-semibold text-red-600">
                  - {formatINR(upfrontInterest)}
                </span>
              </div>

              <div className="border-t border-slate-200" />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Customer Receives
                </span>

                <span className="text-xl font-bold text-teal-700">
                  {formatINR(customerReceives)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-lg bg-white p-3 text-sm text-slate-600">
              <IndianRupee size={17} className="text-teal-700" />
              Repayment:{" "}
              <span className="font-semibold text-slate-800">
                {formatINR(weeklyAmount)} / week
              </span>
              for {weeks} weeks
            </div>
          </div>

          {/* Create Button */}
          <button
            type="button"
            disabled={!customerId}
            onClick={handleSubmit}
            className="mt-6 w-full rounded-xl bg-teal-700 py-3.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Create Loan
          </button>
        </div>
      </div>
    </div>
  );
}

export default NewLoanModal;
