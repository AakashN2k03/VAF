import { UserRound, Users, Wallet } from "lucide-react";

// Format date
const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Format currency
const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) {
    return "Not available";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
};

// Format collection day
const formatCollectionDay = (day) => {
  if (!day) return "Not available";

  return day.charAt(0) + day.slice(1).toLowerCase();
};

// Mask Aadhaar number
const maskAadhaar = (value) => {
  if (!value) return "Not provided";

  const digits = String(value).replace(/\D/g, "");

  if (digits.length !== 12) return "Not available";

  return `XXXX-XXXX-${digits.slice(-4)}`;
};

// Reusable information row
function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-b-0">
      <span className="text-sm text-slate-500">{label}</span>

      <span className="text-right text-sm font-medium text-slate-900">
        {value || "Not available"}
      </span>
    </div>
  );
}

// Customer Overview component
function CustomerOverview({ customer }) {
  // Find active loan
  const activeLoan = customer.loans?.find((loan) => loan.status === "ACTIVE");

  // Get guarantors
  const guarantees = customer.guarantees || [];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Customer Details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-3 flex items-center gap-2">
          <UserRound size={19} className="text-teal-700" />

          <h3 className="font-semibold text-slate-900">Customer</h3>
        </div>

        <InfoRow label="Phone" value={customer.phone} />

        <InfoRow label="Alternate phone" value={customer.alternatePhone} />

        <InfoRow label="Aadhaar" value={maskAadhaar(customer.aadharNumber)} />

        <InfoRow
          label="Collection day"
          value={formatCollectionDay(customer.collectionDay)}
        />

        <InfoRow label="Joined" value={formatDate(customer.createdAt)} />

        <InfoRow label="Address" value={customer.address} />
      </div>

      {/* Guarantor Details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-3 flex items-center gap-2">
          <Users size={19} className="text-teal-700" />

          <h3 className="font-semibold text-slate-900">
            Reference / Guarantor
          </h3>
        </div>

        {guarantees.length > 0 ? (
          guarantees.map((guarantor) => (
            <div
              key={guarantor.id}
              className="border-b border-slate-100 py-3 last:border-b-0"
            >
              <InfoRow label="Name" value={guarantor.name} />

              <InfoRow label="Contact" value={guarantor.phone} />

              <InfoRow label="Relation" value={guarantor.relation} />

              <InfoRow label="Address" value={guarantor.address} />
            </div>
          ))
        ) : (
          <p className="py-4 text-sm text-slate-500">
            No guarantor information available.
          </p>
        )}
      </div>

      {/* Current Loan */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-3 flex items-center gap-2">
          <Wallet size={19} className="text-teal-700" />

          <h3 className="font-semibold text-slate-900">Current loan</h3>
        </div>

        {activeLoan ? (
          <>
            <InfoRow label="Loan number" value={activeLoan.loanNo} />

            <InfoRow
              label="Principal amount"
              value={formatCurrency(activeLoan.principalAmount)}
            />

            <InfoRow
              label="Duration"
              value={`${activeLoan.durationWeeks} weeks`}
            />

            <InfoRow
              label="Start date"
              value={formatDate(activeLoan.startDate)}
            />

            <InfoRow label="End date" value={formatDate(activeLoan.endDate)} />

            <InfoRow label="Status" value="Active" />
          </>
        ) : (
          <p className="py-4 text-sm text-slate-500">
            No active loan available.
          </p>
        )}
      </div>
    </div>
  );
}

export default CustomerOverview;
