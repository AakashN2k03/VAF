// Shared by the preview, the PDF and the Excel file.

export const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);

export const formatDate = (iso) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));

// format: text | money | number | date.  currency: "₹" on screen, "Rs. " or "" in the PDF
export const formatValue = (value, format, currency = "₹") => {
  if (value === null || value === undefined || value === "") return "-";
  if (format === "money") return `${currency}${formatNumber(value)}`;
  if (format === "number") return formatNumber(value);
  if (format === "date") return formatDate(value);
  return String(value);
};

export const isNumeric = (column) =>
  column.format === "money" || column.format === "number";

// "Collections Report", "01 Dec 2026 to 31 Dec 2026" -> "Collections-Report-01-Dec-2026-to-31-Dec-2026"
export const getFileName = (report) => {
  const customer = report.details[0]?.value;
  return [report.title, customer, report.period]
    .filter(Boolean)
    .join(" ")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
};
