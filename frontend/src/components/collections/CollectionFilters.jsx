import { Search, X } from "lucide-react";

function CollectionFilters({ query, setQuery, filter, setFilter }) {
  const filters = ["All", "Prepaid", "Paid", "Unpaid"];

  return (
    <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
      {/* Search */}
      <div className="relative flex-1 flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 h-12">
        <Search size={18} className="text-slate-400 shrink-0" />

        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, phone, card or loan"
          className="w-full outline-none text-sm bg-transparent pr-7"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-4 text-slate-400 hover:text-slate-700 transition"
            title="Clear search"
            aria-label="Clear search"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* Status filters */}
      <div className="flex gap-2 flex-wrap">
        {filters.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            className={`px-4 py-2.5 rounded-full text-sm transition ${
              filter === option
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export default CollectionFilters;
