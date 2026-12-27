function CollectionOverview() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <h3 className="font-semibold text-lg mb-6">
        Monday vs Wednesday collection
      </h3>

      {/* Monday */}
      <div className="mb-7">
        <div className="flex flex-wrap justify-between gap-2 text-sm mb-2">
          <span>Monday · 2 of 6 paid</span>
          <span className="font-semibold">₹2,000 of ₹6,000</span>
        </div>

        <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="w-1/3 h-full bg-[#0D998B] rounded-full" />
        </div>
      </div>

      {/* Wednesday */}
      <div>
        <div className="flex flex-wrap justify-between gap-2 text-sm mb-2">
          <span>Wednesday · 5 of 8 paid</span>
          <span className="font-semibold">₹5,000 of ₹8,000</span>
        </div>

        <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="w-[62.5%] h-full bg-[#0D998B] rounded-full" />
        </div>
      </div>

      {/* Weekly Chart Placeholder */}
      <div className="mt-20">
        <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-400">
          {["W1", "W2", "W3", "W4", "W5", "W6", "W7"].map((week) => (
            <span key={week}>{week}</span>
          ))}
        </div>

        <p className="text-xs text-slate-400 mt-3">
          Weekly collection progress (%)
        </p>
      </div>
    </div>
  );
}

export default CollectionOverview;
