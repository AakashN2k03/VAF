// Date helpers for the reports.
// Dates are handled as "YYYY-MM-DD" strings in Indian time, so the reports give the
// same answer whichever time zone the server runs in.
const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const parse = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

const toISO = (date) => date.toISOString().slice(0, 10);

// Date from the database -> Indian calendar date
export const toISTDate = (date) =>
  toISO(new Date(new Date(date).getTime() + IST_OFFSET_MS));

export const todayIST = () => toISTDate(new Date());

export const addDays = (iso, days) =>
  toISO(new Date(parse(iso).getTime() + days * DAY_MS));

export const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / DAY_MS);

export const isValidISODate = (iso) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const date = parse(iso);
  return !Number.isNaN(date.getTime()) && toISO(date) === iso;
};

// "2026-12-27" -> "27 Dec 2026"
export const formatDate = (iso) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parse(iso));

// "2026-12-23" -> "Wednesday"
export const weekdayName = (iso) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(
    parse(iso),
  );
