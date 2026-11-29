const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

function CollectionSummaryCards({
  totalCustomers,
  collectedAmount,
  pendingAmount,
}) {
  const cards = [
    {
      label: "Customers",
      value: totalCustomers,
    },
    {
      label: "Collected",
      value: formatCurrency(collectedAmount),
    },
    {
      label: "Still to collect",
      value: formatCurrency(pendingAmount),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white border border-slate-200 rounded-2xl p-5"
        >
          <p className="text-sm text-slate-500">{card.label}</p>

          <p className="text-2xl font-semibold mt-2 text-slate-800">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export default CollectionSummaryCards;
