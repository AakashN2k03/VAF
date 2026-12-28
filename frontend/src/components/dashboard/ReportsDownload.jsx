import { useEffect, useState } from "react";
import { FileBarChart, FileSpreadsheet, FileText } from "lucide-react";

import api from "../../services/api";
import ReportPreview from "./reports/ReportPreview";
import {
  COLLECTION_DAYS,
  REPORTS,
  getPeriodRange,
  getPeriods,
  todayIST,
} from "./reports/reportOptions";

const labelClass = "block text-sm font-medium text-slate-700 mb-2";
const inputClass =
  "w-full h-12 border border-slate-300 rounded-xl px-4 text-sm outline-none focus:border-[#0D7C72] bg-white";

function SelectField({ id, label, value, onChange, children }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      >
        {children}
      </select>
    </div>
  );
}

function DateField({ id, label, ...inputProps }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input id={id} className={inputClass} {...inputProps} />
    </div>
  );
}

const renderOptions = (options) =>
  options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  ));

function ReportsDownload() {
  const [reportType, setReportType] = useState(REPORTS[0].value);
  const [period, setPeriod] = useState(REPORTS[0].defaultPeriod);
  const [day, setDay] = useState("ALL");
  const [month, setMonth] = useState(() => todayIST().slice(0, 7));
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [customerId, setCustomerId] = useState("");

  const [customers, setCustomers] = useState([]);
  const [customersError, setCustomersError] = useState("");
  const [result, setResult] = useState(null);
  const [downloading, setDownloading] = useState("");

  const selectedReport = REPORTS.find((report) => report.value === reportType);
  const { filter } = selectedReport;

  // Turn the dropdown values into the API query. It stays empty until everything is selected.
  const range =
    filter === "period"
      ? getPeriodRange(period, { day, month, fromDate, toDate })
      : {};
  const isComplete = filter === "customer" ? Boolean(customerId) : Boolean(range);

  const query = isComplete
    ? new URLSearchParams({
        type: reportType,
        ...(filter === "customer" ? { customerId } : { day, ...range }),
      }).toString()
    : "";

  // Load the preview whenever a dropdown changes
  useEffect(() => {
    if (!query) return;
    let ignore = false;

    const loadReport = async () => {
      try {
        const response = await api.get(`/api/reports?${query}`);
        if (!ignore) setResult({ query, report: response.data.data });
      } catch (error) {
        console.error("Failed to load report:", error);
        if (!ignore) {
          setResult({
            query,
            error: error.response?.data?.message || "Failed to load report.",
          });
        }
      }
    };

    loadReport();
    return () => {
      ignore = true;
    };
  }, [query]);

  // Customer names are only needed for the Customer statement
  useEffect(() => {
    if (filter !== "customer") return;
    let ignore = false;

    const loadCustomers = async () => {
      try {
        const response = await api.get("/api/reports/customers");
        if (ignore) return;
        setCustomers(response.data.data);
        setCustomersError("");
      } catch (error) {
        console.error("Failed to load customers:", error);
        if (!ignore) setCustomersError("Failed to load customers.");
      }
    };

    loadCustomers();
    return () => {
      ignore = true;
    };
  }, [filter]);

  // Only use a result that belongs to the current dropdown values
  const current = query && result?.query === query ? result : null;
  const report = current?.report;

  const handleReportChange = (value) => {
    const next = REPORTS.find((item) => item.value === value);
    setReportType(value);
    if (next.defaultPeriod) setPeriod(next.defaultPeriod);
  };

  const handleDownload = async (format) => {
    try {
      setDownloading(format);
      if (format === "PDF") {
        const { downloadReportPdf } = await import("./reports/reportPdf");
        downloadReportPdf(report);
      } else {
        const { downloadReportExcel } = await import("./reports/reportExcel");
        await downloadReportExcel(report);
      }
    } catch (error) {
      console.error(`${format} download failed:`, error);
      alert(`Could not create the ${format} file. Please try again.`);
    } finally {
      setDownloading("");
    }
  };

  const getMessage = () => {
    if (current?.error) return current.error;
    if (query) return "Loading report...";
    if (filter === "customer") return customersError || "Select a customer to see the statement.";
    if (period === "month") return "Select a month.";
    if (fromDate && toDate) return "From Date cannot be later than To Date.";
    return "Select both From Date and To Date.";
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-[#EAF8F5] flex items-center justify-center">
            <FileBarChart size={21} className="text-[#0D7C72]" />
          </div>

          <h3 className="font-semibold text-lg">Reports & Downloads</h3>
        </div>

        <p className="text-sm text-slate-500 mt-2">
          Choose a report, check it below, then download it.
        </p>
      </div>

      <div className="p-6 space-y-6">
        {/* Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <SelectField
            id="report-type"
            label="Report"
            value={reportType}
            onChange={handleReportChange}
          >
            {renderOptions(REPORTS)}
          </SelectField>

          {filter === "period" && (
            <SelectField
              id="report-period"
              label="Period"
              value={period}
              onChange={setPeriod}
            >
              {renderOptions(getPeriods(reportType))}
            </SelectField>
          )}

          {filter === "customer" ? (
            <SelectField
              id="report-customer"
              label="Customer"
              value={customerId}
              onChange={setCustomerId}
            >
              <option value="">Select a customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.serialNo})
                </option>
              ))}
            </SelectField>
          ) : (
            <SelectField
              id="report-day"
              label="Collection day"
              value={day}
              onChange={setDay}
            >
              {renderOptions(COLLECTION_DAYS)}
            </SelectField>
          )}

          {filter === "period" && period === "month" && (
            <DateField
              id="report-month"
              label="Month"
              type="month"
              value={month}
              max={todayIST().slice(0, 7)}
              onChange={(e) => setMonth(e.target.value)}
            />
          )}

          {filter === "period" && period === "custom" && (
            <>
              <DateField
                id="report-from"
                label="From Date"
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => setFromDate(e.target.value)}
              />
              <DateField
                id="report-to"
                label="To Date"
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
              />
            </>
          )}
        </div>

        {/* Description and download buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <p className="text-sm text-slate-500">{selectedReport.hint}</p>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              disabled={!report || Boolean(downloading)}
              onClick={() => handleDownload("Excel")}
              className="flex items-center justify-center gap-2 border border-[#0D7C72] text-[#0D7C72] hover:bg-[#EAF8F5] disabled:border-slate-300 disabled:text-slate-400 disabled:hover:bg-white disabled:cursor-not-allowed px-5 py-3 rounded-xl text-sm font-semibold transition"
            >
              <FileSpreadsheet size={18} />
              {downloading === "Excel" ? "Preparing..." : "Download Excel"}
            </button>

            <button
              type="button"
              disabled={!report || Boolean(downloading)}
              onClick={() => handleDownload("PDF")}
              className="flex items-center justify-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
            >
              <FileText size={18} />
              {downloading === "PDF" ? "Preparing..." : "Download PDF"}
            </button>
          </div>
        </div>

        {/* Preview */}
        {/* {report ? (
          <ReportPreview key={query} report={report} />
        ) : (
          <p
            className={`text-sm text-center py-8 ${
              current?.error || (filter === "customer" && customersError)
                ? "text-red-500"
                : "text-slate-500"
            }`}
          >
            {getMessage()}
          </p>
        )} */}
      </div>
    </section>
  );
}

export default ReportsDownload;
