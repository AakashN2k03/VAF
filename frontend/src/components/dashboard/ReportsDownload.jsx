import { useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  Download,
  CalendarDays,
  FileBarChart,
} from "lucide-react";

function ReportsDownload() {
  const [reportType, setReportType] = useState("All Transactions");
  const [dateRange, setDateRange] = useState("This Month");
  const [exportFormat, setExportFormat] = useState("Excel");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const reportTypes = [
    "All Transactions",
    "Collection Report",
    "Loan Disbursement Report",
    "Pending Payments Report",
    "Customer-wise Report",
  ];

  const dateRanges = [
    "Today",
    "This Week",
    "Last Week",
    "This Month",
    "Last Month",
    "Custom Range",
  ];

  const handleGenerateReport = () => {
    if (dateRange === "Custom Range") {
      if (!fromDate || !toDate) {
        alert("Please select both From Date and To Date.");
        return;
      }

      if (new Date(fromDate) > new Date(toDate)) {
        alert("From Date cannot be later than To Date.");
        return;
      }
    }

    alert(
      `${exportFormat} report generation will be connected next.\n\nReport: ${reportType}\nPeriod: ${dateRange}`,
    );
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-[#EAF8F5] flex items-center justify-center">
              <FileBarChart size={21} className="text-[#0D7C72]" />
            </div>

            <h3 className="font-semibold text-lg">Reports & Downloads</h3>
          </div>

          <p className="text-sm text-slate-400 mt-2">
            Generate and download your financial reports.
          </p>
        </div>

        <span className="text-xs font-medium text-[#0D7C72] bg-[#EAF8F5] px-3 py-2 rounded-full w-fit">
          Export Center
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Report Type */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Report Category
            </label>

            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full h-12 border border-slate-300 rounded-xl px-4 text-sm outline-none focus:border-[#0D7C72] bg-white"
            >
              {reportTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Date Range
            </label>

            <div className="relative">
              <CalendarDays
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />

              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full h-12 border border-slate-300 rounded-xl pl-11 pr-4 text-sm outline-none focus:border-[#0D7C72] bg-white"
              >
                {dateRanges.map((range) => (
                  <option key={range} value={range}>
                    {range}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Custom Date Range */}
        {dateRange === "Custom Range" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-slate-50 border border-slate-200 rounded-xl p-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                From Date
              </label>

              <input
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full h-11 border border-slate-300 rounded-lg px-3 text-sm outline-none focus:border-[#0D7C72] bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                To Date
              </label>

              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full h-11 border border-slate-300 rounded-lg px-3 text-sm outline-none focus:border-[#0D7C72] bg-white"
              />
            </div>
          </div>
        )}

        {/* Export Format */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Download Format
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Excel */}
            <button
              type="button"
              onClick={() => setExportFormat("Excel")}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition ${
                exportFormat === "Excel"
                  ? "border-[#0D7C72] bg-[#EAF8F5]"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center">
                <FileSpreadsheet size={27} className="text-green-600" />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-sm">Excel Spreadsheet</p>
                <p className="text-xs text-slate-400 mt-1">.xlsx format</p>
              </div>

              <div
                className={`w-4 h-4 rounded-full border-2 ${
                  exportFormat === "Excel"
                    ? "border-[#0D7C72] bg-[#0D7C72]"
                    : "border-slate-300"
                }`}
              />
            </button>

            {/* PDF */}
            <button
              type="button"
              onClick={() => setExportFormat("PDF")}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition ${
                exportFormat === "PDF"
                  ? "border-[#0D7C72] bg-[#EAF8F5]"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center">
                <FileText size={27} className="text-red-500" />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-sm">PDF Document</p>
                <p className="text-xs text-slate-400 mt-1">.pdf format</p>
              </div>

              <div
                className={`w-4 h-4 rounded-full border-2 ${
                  exportFormat === "PDF"
                    ? "border-[#0D7C72] bg-[#0D7C72]"
                    : "border-slate-300"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            Your report will include records matching the selected filters.
          </p>

          <button
            type="button"
            onClick={handleGenerateReport}
            className="flex items-center justify-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] text-white px-6 py-3 rounded-xl text-sm font-semibold transition"
          >
            <Download size={18} />
            Generate Report
          </button>
        </div>
      </div>
    </section>
  );
}

export default ReportsDownload;
