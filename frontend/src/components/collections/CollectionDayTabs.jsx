function CollectionDayTabs({ day, setDay }) {
  return (
    <div className="flex gap-2">
      {["Monday", "Wednesday"].map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setDay(option)}
          className={`flex-1 sm:flex-none px-6 py-3 rounded-xl font-medium ${
            day === option
              ? "bg-[#0D7C72] text-white"
              : "bg-white border border-slate-200 text-slate-600"
          }`}
        >
          {option} Collections
        </button>
      ))}
    </div>
  );
}

export default CollectionDayTabs;
