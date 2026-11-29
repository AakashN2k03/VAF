// Date helpers for the reports.
// Dates are handled as "YYYY-MM-DD" strings and calculated in UTC, so a server in any
// time zone gives the same answer. "Today" is taken in India time (the business day).
const DAY_MS = 24 * 60 * 60 * 1000;

const parse = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

// Date object (as returned by Prisma) -> "YYYY-MM-DD"
export const toISODate = (date) => new Date(date).toISOString().slice(0, 10);

export const todayISO = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export const addDays = (iso, days) =>
  toISODate(new Date(parse(iso).getTime() + days * DAY_MS));

export const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / DAY_MS);

// 0 = Sunday ... 6 = Saturday
export const weekdayOf = (iso) => parse(iso).getUTCDay();

// Collections happen on Monday (1) and Wednesday (3)
export const isCollectionDay = (iso) => [1, 3].includes(weekdayOf(iso));

export const latestWeekdayOnOrBefore = (iso, weekday) =>
  addDays(iso, -((weekdayOf(iso) - weekday + 7) % 7));

export const isValidISODate = (iso) =>
  /^\d{4}-\d{2}-\d{2}$/.test(iso) && toISODate(parse(iso)) === iso;
