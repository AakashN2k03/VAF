import { useState, useEffect } from "react";
import { X, Wallet, IndianRupee, CalendarDays } from "lucide-react";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

// Format date as YYYY-MM-DD for date input
const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Find the next Monday or Wednesday
const getNextCollectionDate = (collectionDay) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const targetDay = collectionDay === "MONDAY" ? 1 : 3;

  let difference = (targetDay - today.getDay() + 7) % 7;

  if (difference === 0) {
    difference = 7;
  }

  today.setDate(today.getDate() + difference);

  return formatDate(today);
};

// Add duration in weeks to start date
const calculateEndDate = (startDate, weeks) => {
  if (!startDate || !Number.isInteger(weeks) || weeks <= 0) {
    return "";
  }

  const date = new Date(`${startDate}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  date.setDate(date.getDate() + (weeks - 1) * 7);

  return formatDate(date);
};

function NewLoanModal({
  customers = [],
  onClose,
  onCreate,
  creatingLoan,
  loanError,
}) {
  const [customerId, setCustomerId] = useState("");
  const [principalAmount, setPrincipalAmount] = useState("10000");
  const [upfrontInterestAmount, setUpfrontInterestAmount] = useState("2000");
  const [durationWeeks, setDurationWeeks] = useState("10");
  const [startDate, setStartDate] = useState("");

  const selectedCustomer = customers.find(
    (customer) => customer.id === Number(customerId),
  );

  const principal = Number(principalAmount);
  const interest = Number(upfrontInterestAmount);
  const weeks = Number(durationWeeks);

  const disbursedAmount = principal - interest;
  const weeklyAmount = weeks > 0 ? principal / weeks : 0;

  // Automatically set the start date when customer changes
  useEffect(() => {
    if (!selectedCustomer) {
      setStartDate("");
      return;
    }

    setStartDate(getNextCollectionDate(selectedCustomer.collectionDay));
  }, [customerId]);

  const endDate = calculateEndDate(startDate, weeks);

  // Only allow the customer's assigned collection day
  const isCorrectCollectionDay = (dateValue) => {
    if (!dateValue || !selectedCustomer) return false;

    const date = new Date(`${dateValue}T00:00:00`);

    const expectedDay = selectedCustomer.collectionDay === "MONDAY" ? 1 : 3;

    return date.getDay() === expectedDay;
  };

  const isValid =
    customerId !== "" &&
    selectedCustomer &&
    principalAmount !== "" &&
    upfrontInterestAmount !== "" &&
    durationWeeks !== "" &&
    Number.isFinite(principal) &&
    Number.isFinite(interest) &&
    Number.isInteger(weeks) &&
    principal > 0 &&
    interest >= 0 &&
    interest <= principal &&
    weeks > 0 &&
    isCorrectCollectionDay(startDate) &&
    endDate !== "";

  const handleSubmit = () => {
    if (!isValid) return;

    onCreate({
      customerId: Number(customerId),
      principalAmount: principal,
      upfrontInterestAmount: interest,
      durationWeeks: weeks,
      startDate,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      {/* Modal Container */}
      <div className="flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
              <Wallet size={22} className="text-teal-700" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">New Loan</h2>

              <p className="mt-0.5 text-sm text-slate-500">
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

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="space-y-5">
            {/* Customer */}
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
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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

              {selectedCustomer && (
                <p className="mt-2 text-xs text-teal-700">
                  Collection Day: {selectedCustomer.collectionDay}
                </p>
              )}
            </div>

            {/* Principal Amount */}
            <div>
              <label
                htmlFor="principalAmount"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Principal Amount (₹)
              </label>

              <input
                id="principalAmount"
                type="number"
                min="0.01"
                step="0.01"
                value={principalAmount}
                onChange={(e) => setPrincipalAmount(e.target.value)}
                placeholder="Enter principal amount"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            {/* Upfront Interest */}
            <div>
              <label
                htmlFor="upfrontInterest"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Upfront Interest (₹)
              </label>

              <input
                id="upfrontInterest"
                type="number"
                min="0"
                step="0.01"
                value={upfrontInterestAmount}
                onChange={(e) => setUpfrontInterestAmount(e.target.value)}
                placeholder="Enter upfront interest"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />

              {interest > principal && (
                <p className="mt-2 text-xs text-red-600">
                  Interest cannot exceed the principal amount.
                </p>
              )}
            </div>

            {/* Duration */}
            <div>
              <label
                htmlFor="durationWeeks"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Repayment Duration (Weeks)
              </label>

              <input
                id="durationWeeks"
                type="number"
                min="1"
                step="1"
                value={durationWeeks}
                onChange={(e) => setDurationWeeks(e.target.value)}
                placeholder="Enter number of weeks"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            {/* Start Date */}
            <div>
              <label
                htmlFor="startDate"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <CalendarDays size={16} />
                Start Date
              </label>

              <input
                id="startDate"
                type="date"
                value={startDate}
                disabled={!selectedCustomer}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:bg-slate-100"
              />

              {selectedCustomer && (
                <p className="mt-2 text-xs text-slate-500">
                  Select a {selectedCustomer.collectionDay.toLowerCase()}.
                </p>
              )}

              {startDate && !isCorrectCollectionDay(startDate) && (
                <p className="mt-2 text-xs text-red-600">
                  Start date must match the customer's collection day.
                </p>
              )}
            </div>

            {/* End Date */}
            <div>
              <label
                htmlFor="endDate"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <CalendarDays size={16} />
                End Date
              </label>

              <input
                id="endDate"
                type="date"
                value={endDate}
                readOnly
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-600 outline-none"
              />

              <p className="mt-2 text-xs text-slate-500">
                Automatically calculated based on the repayment duration.
              </p>
            </div>

            {/* Loan Summary */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="mb-4 text-sm font-bold text-slate-800">
                Loan Summary
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Principal Amount</span>

                  <span className="font-semibold text-slate-800">
                    {formatINR(principal || 0)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Upfront Interest</span>

                  <span className="font-semibold text-red-600">
                    - {formatINR(interest || 0)}
                  </span>
                </div>

                <div className="border-t border-slate-200" />

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">
                    Customer Receives
                  </span>

                  <span className="text-xl font-bold text-teal-700">
                    {formatINR(disbursedAmount >= 0 ? disbursedAmount : 0)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-lg bg-white p-3 text-sm text-slate-600">
                <IndianRupee size={17} className="text-teal-700" />
                Repayment:
                <span className="font-semibold text-slate-800">
                  {formatINR(weeklyAmount)} / week
                </span>
                for {weeks > 0 ? weeks : 0} weeks
              </div>
            </div>

            {/* API Error */}
            {loanError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {loanError}
              </div>
            )}

            {/* Create Button */}
            <button
              type="button"
              disabled={!isValid || creatingLoan}
              onClick={handleSubmit}
              className="w-full rounded-xl bg-teal-700 py-3.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creatingLoan ? "Creating Loan..." : "Create Loan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NewLoanModal;
