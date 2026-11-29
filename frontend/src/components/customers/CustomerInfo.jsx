import { useState } from "react";
import { ArrowLeft, Phone } from "lucide-react";

import CustomerOverview from "./CustomerOverview.jsx";

// Format collection day
const formatCollectionDay = (day) => {
  if (!day) return "Not available";

  return day.charAt(0) + day.slice(1).toLowerCase();
};

// Main Customer Info component
function CustomerInfo({ customer, onBack, onLoanHistory, onPaymentHistory }) {
  const [activeTab, setActiveTab] = useState("overview");

  if (!customer) return null;

  return (
    <div className="min-h-full bg-slate-50 p-6 lg:p-9">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="mb-7 flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-900"
      >
        <ArrowLeft size={17} />
        Back to customers
      </button>

      {/* Customer Header */}
      <div className="mb-6 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-2xl font-semibold text-teal-700">
            {customer.name?.charAt(0)?.toUpperCase()}
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {customer.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Card {customer.serialNo} ·{" "}
              {formatCollectionDay(customer.collectionDay)} collection
            </p>
          </div>
        </div>

        <a
          href={`tel:${customer.phone}`}
          className="flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Phone size={17} />
          {customer.phone}
        </a>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {/* Overview */}
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`rounded-full border px-5 py-3 text-sm font-medium transition ${
            activeTab === "overview"
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          Overview
        </button>

        {/* Loan History */}
        <button
          type="button"
          onClick={onLoanHistory}
          className="cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Loan History
        </button>

        {/* Payment History */}
        <button
          type="button"
          onClick={onPaymentHistory}
          className="cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Payment History
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && <CustomerOverview customer={customer} />}
    </div>
  );
}

export default CustomerInfo;
