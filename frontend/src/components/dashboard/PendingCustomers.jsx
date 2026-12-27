import { pendingCustomers } from "./dashboardData";

function PendingCustomers({ search }) {
  const filteredCustomers = pendingCustomers.filter((customer) =>
    `${customer.name} ${customer.id}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-lg">Pending customers</h3>

        <span className="text-xs text-slate-400">
          {filteredCustomers.length} records
        </span>
      </div>

      <div className="space-y-5">
        {filteredCustomers.map((customer) => (
          <div
            key={customer.id}
            className="flex justify-between items-center gap-2"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{customer.name}</p>

              <p className="text-xs text-slate-400 mt-0.5">
                {customer.id} · {customer.day}
              </p>
            </div>

            <span
              className={`text-xs px-3 py-1.5 rounded-full shrink-0 ${
                customer.status === "Late"
                  ? "bg-red-50 text-red-600"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {customer.status}
            </span>
          </div>
        ))}

        {filteredCustomers.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-8">
            No matching customers found.
          </p>
        )}
      </div>
    </div>
  );
}

export default PendingCustomers;
