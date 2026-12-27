import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Download, Search, X } from "lucide-react";

import {
  addDays,
  fetchCollectionsReport,
  fetchNewCustomersReport,
  fetchNotPaidReport,
  firstOfMonth,
  firstOfPrevMonth,
  formatDayDate,
  formatRange,
  isCollectionDay,
  lastOfMonth,
  latestCollectionDay,
  todayISO,
  weekStartOf,
} from "./ReportData.jsx";
import {
  breakdownByDate,
  consolidateCollections,
  consolidateNewCustomers,
  consolidateNotPaid,
  filterRows,
  moneyBlock,
  newCustomersByDate,
  notPaidByDate,
  summarizeCollections,
  summarizeNewCustomers,
  summarizeNotPaid,
} from "./ReportLogic.jsx";
import {
  downloadCollectionsPdf,
  downloadNewCustomersPdf,
  downloadNotPaidPdf,
} from "./ReportPdf.jsx";
import {
  CollectionsView,
  NewCustomersView,
  NotPaidView,
} from "./ReportViews.jsx";

/* ========================= PERIOD BAR (quick select + date filters) ========================= */

const buildPresets = (today, mode) => {
  const notPaid = mode === "notPaid";
  // Not Paid only looks at dates before today, so its "latest" day is the last one that is already over
  const latest = latestCollectionDay(notPaid ? addDays(today, -1) : today);
  const thisWeek = weekStartOf(today);
  const prevMonth = firstOfPrevMonth(today);

  const presets = [
    {
      key: "latest",
      label: notPaid ? "Last collection day" : "Latest collection day",
      from: latest,
      to: latest,
    },
    {
      key: "thisWeek",
      label: "This week",
      from: thisWeek,
      to: addDays(thisWeek, 6),
    },
    {
      key: "lastWeek",
      label: "Last week",
      from: addDays(thisWeek, -7),
      to: addDays(thisWeek, -1),
    },
    {
      key: "thisMonth",
      label: "This month",
      from: firstOfMonth(today),
      to: lastOfMonth(today),
    },
    {
      key: "lastMonth",
      label: "Last month",
      from: prevMonth,
      to: lastOfMonth(prevMonth),
    },
  ];

  // everyone who is still overdue, whichever Monday / Wednesday it was (up to 1 year back)
  if (notPaid)
    presets.push({
      key: "allOverdue",
      label: "All overdue",
      from: addDays(today, -365),
      to: today,
    });

  return presets;
};

const chip = (active) =>
  `px-4 py-2 rounded-xl text-sm font-medium border transition ${
    active
      ? "bg-[#0D7C72] border-[#0D7C72] text-white"
      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
  }`;

const inputClass =
  "border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white outline-none focus:border-[#0D7C72]";

// Monday / Wednesday dates between two days (never later than `end`)
const collectionDaysBetween = (from, end) => {
  const days = [];
  for (
    let d = from, guard = 0;
    d <= end && guard < 400;
    d = addDays(d, 1), guard++
  ) {
    if (isCollectionDay(d)) days.push(d);
  }
  return days;
};

// Plain-language sentence telling the user exactly what they are looking at
const buildCaption = (mode, from, to, today, isAllOverdue) => {
  if (mode === "customers")
    return `Customers who joined between ${formatRange(from, to)}`;

  if (mode === "notPaid") {
    if (isAllOverdue)
      return "Showing every installment that is still unpaid, Monday and Wednesday wise (up to 1 year back).";

    const yesterday = addDays(today, -1);
    const days = collectionDaysBetween(from, to > yesterday ? yesterday : to);
    let text = `Unpaid installments for ${formatRange(from, to)}`;
    if (days.length === 0)
      return `${text} - no Monday or Wednesday that is already over in this range`;

    text += ` - ${days.length} collection day${days.length === 1 ? "" : "s"}`;
    if (days.length <= 6) text += `: ${days.map(formatDayDate).join(", ")}`;
    if (to >= today) text += ". Today and later dates are not overdue yet.";
    return text;
  }

  const days = collectionDaysBetween(from, to > today ? today : to);

  let text = `Showing ${formatRange(from, to)}`;
  if (days.length === 0)
    return `${text} - no Monday or Wednesday collection day in this range`;

  text += ` - ${days.length} collection day${days.length === 1 ? "" : "s"}`;
  if (days.length <= 6) text += `: ${days.map(formatDayDate).join(", ")}`;
  if (to > today) text += ". Dates after today are not included.";
  return text;
};

function PeriodBar({ from, to, setRange, mode, today }) {
  const presets = buildPresets(today, mode);
  const activePreset = presets.find((p) => p.from === from && p.to === to);

  const isWholeMonth = from === firstOfMonth(from) && to === lastOfMonth(from);

  const changeFrom = (value) => {
    if (!value) return;
    setRange(value, value > to ? value : to);
  };

  const changeTo = (value) => {
    if (!value) return;
    setRange(value < from ? value : from, value);
  };

  const changeMonth = (value) => {
    if (!value) return;
    const first = `${value}-01`;
    setRange(first, lastOfMonth(first));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-700 mr-1">
          Quick select
        </span>
        {presets.map((p) => (
          <button
            key={p.key}
            type="button"
            className={chip(activePreset?.key === p.key)}
            onClick={() => setRange(p.from, p.to)}
          >
            {p.label}
          </button>
        ))}
        {!activePreset && <span className={chip(true)}>Custom range</span>}
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <label className="text-xs text-slate-500 space-y-1 block">
          From
          <input
            type="date"
            value={from}
            onChange={(e) => changeFrom(e.target.value)}
            className={`${inputClass} block`}
          />
        </label>

        <label className="text-xs text-slate-500 space-y-1 block">
          To
          <input
            type="date"
            value={to}
            onChange={(e) => changeTo(e.target.value)}
            className={`${inputClass} block`}
          />
        </label>

        <span className="hidden sm:block text-slate-300 pb-2">or</span>

        <label className="text-xs text-slate-500 space-y-1 block">
          Whole month
          <input
            type="month"
            value={isWholeMonth ? from.slice(0, 7) : ""}
            max={today.slice(0, 7)}
            onChange={(e) => changeMonth(e.target.value)}
            className={`${inputClass} block`}
          />
        </label>
      </div>

      <div className="flex items-start gap-2 bg-[#EAF8F5] text-[#08796F] rounded-xl px-3.5 py-2.5 text-sm">
        <CalendarDays size={17} className="mt-0.5 shrink-0" />
        <span>
          {buildCaption(
            mode,
            from,
            to,
            today,
            activePreset?.key === "allOverdue",
          )}
        </span>
      </div>
    </div>
  );
}

const TABS = [
  { key: "collections", label: "Collections" },
  { key: "notPaid", label: "Not Paid" },
  { key: "newCustomers", label: "New Customers" },
];

const SEARCH_HINT = {
  collections:
    "Search name, phone, card no, loan no, reference person, GPay, penalty, date...",
  notPaid:
    "Search name, phone, card no, reference person, Monday, Wednesday, date...",
  newCustomers:
    "Search name, phone, card no, loan no, reference person, date...",
};

/* ========================= REPORTS PAGE ========================= */
function Reports() {
  const today = todayISO();
  const startDay = latestCollectionDay(today);

  const [tab, setTab] = useState("collections");

  // Each tab remembers its own dates.
  // Collections / New Customers start on the most recent Monday/Wednesday, so a Friday login lands on Wednesday's data.
  // Not Paid starts on "All overdue" (everyone who is still unpaid, grouped Monday / Wednesday wise).
  const [ranges, setRanges] = useState({
    collections: { from: startDay, to: startDay },
    newCustomers: { from: startDay, to: startDay },
    notPaid: { from: addDays(today, -365), to: today },
  });
  const range = ranges[tab];
  const setRange = (from, to) =>
    setRanges((current) => ({ ...current, [tab]: { from, to } }));

  const [query, setQuery] = useState("");

  // A loaded report remembers exactly which tab + dates it belongs to ("key").
  // The screen only uses it when the key still matches, so switching tabs can never
  // show one report's data inside another report's screen.
  const [result, setResult] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const key = `${tab}|${range.from}|${range.to}`;

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data =
          tab === "collections"
            ? await fetchCollectionsReport(range.from, range.to)
            : tab === "newCustomers"
              ? await fetchNewCustomersReport(range.from, range.to)
              : await fetchNotPaidReport(range.from, range.to);

        if (!cancelled) setResult({ key, data });
      } catch (err) {
        if (!cancelled) {
          setResult({
            key,
            error:
              err.response?.data?.message ||
              err.message ||
              "Failed to load report",
          });
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [key, tab, range.from, range.to]);

  const ready = result && result.key === key;
  const error = ready ? result.error : "";
  const data = ready && !error ? result.data : null;

  // Search -> filtered rows -> date blocks + totals (so totals and PDF always match the screen)
  const view = useMemo(() => {
    if (!data) return null;
    const searching = Boolean(query.trim());

    if (tab === "collections") {
      const paid = filterRows(data.paid, query);
      const pending = filterRows(data.pending, query);
      const summary = summarizeCollections(paid, pending);
      return {
        paid,
        pending,
        summary,
        totalPaid: data.paid.length,
        totalPending: data.pending.length,
        breakdown: breakdownByDate(paid, pending),
        money: searching
          ? { in: moneyBlock(summary, data.disbursements).in, out: null }
          : moneyBlock(summary, data.disbursements),
        consolidated: consolidateCollections(summary),
      };
    }

    if (tab === "notPaid") {
      const rows = filterRows(data.rows, query);
      return {
        rows,
        total: data.rows.length,
        summary: summarizeNotPaid(rows),
        groups: notPaidByDate(rows, data.dates, searching),
        consolidated: consolidateNotPaid(rows, data.dates, searching),
      };
    }

    const rows = filterRows(data.rows, query);
    const summary = summarizeNewCustomers(rows);
    return {
      rows,
      total: data.rows.length,
      summary,
      groups: newCustomersByDate(rows),
      consolidated: consolidateNewCustomers(summary),
    };
  }, [data, tab, query]);

  const switchTab = (next) => {
    setTab(next);
    setQuery("");
  };

  const handleDownload = async () => {
    if (!data || !view) return;
    const filter = query.trim();

    try {
      setDownloading(true);
      if (tab === "collections")
        await downloadCollectionsPdf({ ...data, ...view, query: filter });
      else if (tab === "notPaid")
        await downloadNotPaidPdf({
          asOf: data.asOf,
          from: data.from,
          to: data.to,
          summary: view.summary,
          groups: view.groups,
          consolidated: view.consolidated,
          query: filter,
        });
      else
        await downloadNewCustomersPdf({
          from: data.from,
          to: data.to,
          summary: view.summary,
          groups: view.groups,
          consolidated: view.consolidated,
          query: filter,
        });
    } catch (err) {
      console.error("PDF download failed:", err);
      alert("Could not create the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Report type */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => switchTab(item.key)}
            className={`flex-1 sm:flex-none px-6 py-3 rounded-xl font-medium ${
              tab === item.key
                ? "bg-[#0D7C72] text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Quick select + date filters (every report is listed date-wise) */}
      <PeriodBar
        from={range.from}
        to={range.to}
        setRange={setRange}
        mode={tab === "newCustomers" ? "customers" : tab}
        today={today}
      />

      {/* Search + Download */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 bg-white border border-slate-300 rounded-xl px-3.5 h-12 focus-within:border-[#0D7C72]">
          <Search size={18} className="text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={SEARCH_HINT[tab]}
            className="w-full outline-none text-sm bg-transparent placeholder:text-slate-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!view || downloading}
          className="flex items-center justify-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 h-12 rounded-xl text-sm font-semibold"
        >
          <Download size={18} />
          {downloading
            ? "Preparing PDF..."
            : query.trim()
              ? "Download filtered PDF"
              : "Download PDF"}
        </button>
      </div>

      {!ready && (
        <div className="text-center py-10 text-slate-500">
          Loading report...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {view && tab === "collections" && (
        <CollectionsView {...view} query={query.trim()} />
      )}
      {view && tab === "notPaid" && (
        <NotPaidView asOf={data.asOf} {...view} query={query.trim()} />
      )}
      {view && tab === "newCustomers" && (
        <NewCustomersView {...view} query={query.trim()} />
      )}
    </div>
  );
}

export default Reports;
