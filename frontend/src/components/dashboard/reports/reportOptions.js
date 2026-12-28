// Dropdown options for the Reports & Downloads box, and the dates behind each period.
// Dates are "YYYY-MM-DD" strings in Indian time.

const DAY_MS = 24 * 60 * 60 * 1000;

const parse = (iso) => new Date(`${iso}T00:00:00Z`);
const toISO = (date) => date.toISOString().slice(0, 10);

export const todayIST = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const addDays = (iso, days) =>
  toISO(new Date(parse(iso).getTime() + days * DAY_MS));

const firstOfMonth = (iso) => `${iso.slice(0, 7)}-01`;

const lastOfMonth = (iso) => {
  const [year, month] = iso.split("-").map(Number);
  return toISO(new Date(Date.UTC(year, month, 0)));
};

// Latest date on or before `iso` that falls on `weekday` (1 = Monday, 3 = Wednesday)
const latestWeekday = (iso, weekday) =>
  addDays(iso, -((parse(iso).getUTCDay() - weekday + 7) % 7));

const latestCollectionDate = (today, day) => {
  const monday = latestWeekday(today, 1);
  const wednesday = latestWeekday(today, 3);
  if (day === "MONDAY") return monday;
  if (day === "WEDNESDAY") return wednesday;
  return monday > wednesday ? monday : wednesday;
};

// filter: "period" = dates + collection day, "day" = collection day only,
//         "customer" = choose a customer
export const REPORTS = [
  {
    value: "collections",
    label: "Collections",
    hint: "Who paid, who collected it, and who has not paid.",
    filter: "period",
    defaultPeriod: "latest",
  },
  {
    value: "pending",
    label: "Pending payments",
    hint: "Everyone who still has to pay, with phone numbers and days overdue.",
    filter: "period",
    defaultPeriod: "all",
  },
  {
    value: "new-customers",
    label: "New customers",
    hint: "Customers who joined in the selected period.",
    filter: "period",
    defaultPeriod: "this-month",
  },
  {
    value: "loans-given",
    label: "Loans given",
    hint: "Loan amount, upfront interest and cash given to customers.",
    filter: "period",
    defaultPeriod: "this-month",
  },
  {
    value: "loan-status",
    label: "Loan payment status",
    hint: "Every loan with weeks paid, amount paid and balance, as on today.",
    filter: "day",
  },
  {
    value: "customer-statement",
    label: "Customer statement",
    hint: "One customer's loans and every payment they made.",
    filter: "customer",
  },
];

export const COLLECTION_DAYS = [
  { value: "ALL", label: "Monday and Wednesday" },
  { value: "MONDAY", label: "Monday" },
  { value: "WEDNESDAY", label: "Wednesday" },
];

const PERIODS = [
  { value: "latest", label: "Latest collection day" },
  { value: "today", label: "Today" },
  { value: "this-week", label: "This week" },
  { value: "last-week", label: "Last week" },
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "month", label: "Pick a month" },
  { value: "custom", label: "Custom dates" },
];

export const getPeriods = (reportType) =>
  reportType === "pending"
    ? [{ value: "all", label: "All pending till today" }, ...PERIODS]
    : PERIODS;

// Returns { from, to } for the selected period, or null when a date is still missing
export const getPeriodRange = (period, { day, month, fromDate, toDate }) => {
  const today = todayIST();
  const monday = latestWeekday(today, 1);

  switch (period) {
    case "all":
      return { to: today };
    case "latest": {
      const date = latestCollectionDate(today, day);
      return { from: date, to: date };
    }
    case "today":
      return { from: today, to: today };
    case "this-week":
      return { from: monday, to: addDays(monday, 6) };
    case "last-week":
      return { from: addDays(monday, -7), to: addDays(monday, -1) };
    case "this-month":
      return { from: firstOfMonth(today), to: lastOfMonth(today) };
    case "last-month": {
      const date = addDays(firstOfMonth(today), -1);
      return { from: firstOfMonth(date), to: date };
    }
    case "month":
      return month
        ? { from: `${month}-01`, to: lastOfMonth(`${month}-01`) }
        : null;
    case "custom":
      return fromDate && toDate && fromDate <= toDate
        ? { from: fromDate, to: toDate }
        : null;
    default:
      return null;
  }
};
