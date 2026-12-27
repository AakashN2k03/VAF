// ALL report data in one file:
//   1. Business rules        2. Date helpers        3. Money format
//   4. DUMMY data (delete this block when the database is connected)
//   5. Fetch functions (set USE_MOCK = false to call the real API)
import api from "../../services/api";

const USE_MOCK = true;

/* ========================= 1. BUSINESS RULES ========================= */
// Business rules for loan collections (kept in one place).
export const RULES = {
  WEEKLY_AMOUNT: 1000, // standard weekly installment
  PENALTY: 200, // flat penalty when an installment is paid after its due date
  GPAY_CHARGE: 50, // extra charge on every GPay payment
};

/* ========================= 2. DATE HELPERS ========================= */
// All dates are handled as "YYYY-MM-DD" strings and calculated in UTC,
// so results never shift because of the viewer's time zone.

const DAY_MS = 24 * 60 * 60 * 1000;

const parse = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

export const toISO = (date) => date.toISOString().slice(0, 10);

export const addDays = (iso, days) =>
  toISO(new Date(parse(iso).getTime() + days * DAY_MS));

export const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / DAY_MS);

// 0 = Sunday ... 6 = Saturday
export const weekdayOf = (iso) => parse(iso).getUTCDay();

export const todayISO = () => new Date().toLocaleDateString("en-CA");

// Most recent date on or before `iso` that falls on `weekday`
export const latestWeekdayOnOrBefore = (iso, weekday) =>
  addDays(iso, -((weekdayOf(iso) - weekday + 7) % 7));

export const latestCollectionDay = (iso) => {
  const monday = latestWeekdayOnOrBefore(iso, 1);
  const wednesday = latestWeekdayOnOrBefore(iso, 3);
  return monday > wednesday ? monday : wednesday;
};

export const weekStartOf = (iso) => latestWeekdayOnOrBefore(iso, 1);

export const isCollectionDay = (iso) => [1, 3].includes(weekdayOf(iso));

export const formatDate = (iso, withYear = true) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(parse(iso));

export const formatWeekday = (iso) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: "UTC" }).format(
    parse(iso),
  );

export const firstOfMonth = (iso) => `${iso.slice(0, 8)}01`;

export const lastOfMonth = (iso) => {
  const [y, m] = iso.split("-").map(Number);
  return toISO(new Date(Date.UTC(y, m, 0)));
};

export const firstOfPrevMonth = (iso) => {
  const [y, m] = iso.split("-").map(Number);
  return toISO(new Date(Date.UTC(y, m - 2, 1)));
};

export const formatDayDate = (iso) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(parse(iso));

export const formatRange = (from, to) =>
  from === to ? formatDate(from) : `${formatDate(from)} - ${formatDate(to)}`;

export const monthLabel = (iso) =>
  new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parse(iso));

/* ========================= 3. MONEY FORMAT ========================= */
export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

/* ========================= 4. DUMMY DATA ========================= */
// DUMMY DATA - used until the report APIs are connected to the database.
// Dates are generated relative to today so the report always has something to show.
// Shapes mirror the planned Loan / LoanPayment (+ Guarantee) tables.

const PEOPLE = [
  ["VAF-001", "Ramesh K", "98401 11001", "Selvi R", "Wife", "98401 91001"],
  [
    "VAF-002",
    "Murugan S",
    "98401 11002",
    "Karthik S",
    "Brother",
    "98401 91002",
  ],
  ["VAF-003", "Kavitha R", "98401 11003", "Raman P", "Husband", "98401 91003"],
  [
    "VAF-004",
    "Lakshmi S",
    "98401 11004",
    "Sundar M",
    "Neighbour",
    "98401 91004",
  ],
  [
    "VAF-005",
    "Meena Kumari",
    "98401 11005",
    "Anand K",
    "Brother",
    "98401 91005",
  ],
  ["VAF-006", "Murugan P", "98401 11006", "Devi P", "Wife", "98401 91006"],
  ["VAF-007", "Saranya R", "98401 11007", "Ravi G", "Father", "98401 91007"],
  ["VAF-008", "Dhanalakshmi", "98401 11008", "Gopal T", "Son", "98401 91008"],
  ["VAF-009", "Poongodi", "98401 11009", "Velu S", "Husband", "98401 91009"],
  ["VAF-010", "Arumugam K", "98401 11010", "Mani A", "Friend", "98401 91010"],
  ["VAF-011", "Revathi M", "98401 11011", "Bala M", "Brother", "98401 91011"],
  ["VAF-012", "Suresh B", "98401 11012", "Latha B", "Wife", "98401 91012"],
  ["VAF-013", "Anitha D", "98401 11013", "Prakash D", "Husband", "98401 91013"],
  ["VAF-014", "Karthikeyan N", "98401 11014", "Uma N", "Mother", "98401 91014"],
  ["VAF-015", "Janaki V", "98401 11015", "Hari V", "Husband", "98401 91015"],
  ["VAF-016", "Selvam T", "98401 11016", "Rani T", "Wife", "98401 91016"],
];

// weeks ago the loan's first installment fell (0 = latest Monday/Wednesday)
// (-1 = first installment is next week, i.e. a brand new customer)
const START_WEEKS_AGO = [8, 7, 6, 5, 4, 3, 2, 8, 6, 5, 4, 3, 1, 0, -1, -1];

export const buildMockData = (today = todayISO()) => {
  const lastMonday = latestWeekdayOnOrBefore(today, 1);
  const lastWednesday = latestWeekdayOnOrBefore(today, 3);

  const loans = [];
  const payments = [];

  PEOPLE.forEach(([serialNo, name, phone, gName, gRelation, gPhone], i) => {
    const collectionDay = i < 7 || i === 14 ? "MONDAY" : "WEDNESDAY";
    const anchor = collectionDay === "MONDAY" ? lastMonday : lastWednesday;
    const startDate = addDays(anchor, -7 * START_WEEKS_AGO[i]);

    const loan = {
      loanId: i + 1,
      loanNo: `LN-${String(i + 1).padStart(4, "0")}`,
      customer: { serialNo, name, phone },
      guarantor: { name: gName, relation: gRelation, phone: gPhone },
      collectionDay,
      principalAmount: 10000,
      upfrontInterestAmount: 2000,
      disbursedAmount: 8000,
      durationWeeks: 10,
      weeklyAmount: RULES.WEEKLY_AMOUNT,
      startDate,
      endDate: addDays(startDate, 9 * 7),
      disbursedOn: addDays(startDate, -7),
      customerJoinedOn: addDays(startDate, -7), // customer.createdAt
      status: "ACTIVE",
    };
    loans.push(loan);

    for (let n = 1; n <= loan.durationWeeks; n++) {
      const dueDate = addDays(startDate, (n - 1) * 7);
      if (dueDate > today) break;

      const pattern = (i * 7 + n * 3) % 10;
      if (pattern <= 1) continue; // not paid

      const late = pattern === 2 || pattern === 3;
      const paymentDate = late ? addDays(dueDate, 2) : dueDate;
      if (paymentDate > today) continue; // late payer hasn't paid yet

      const mode = (i + n) % 3 === 0 ? "GPAY" : "CASH";
      const penaltyAmount = paymentDate > dueDate ? RULES.PENALTY : 0;
      const gpayCharge = mode === "GPAY" ? RULES.GPAY_CHARGE : 0;

      payments.push({
        loanId: loan.loanId,
        installmentNo: n,
        dueDate,
        paymentDate,
        paymentMode: mode,
        installmentAmount: RULES.WEEKLY_AMOUNT,
        penaltyAmount,
        gpayCharge,
        amountPaid: RULES.WEEKLY_AMOUNT + penaltyAmount + gpayCharge,
      });
    }
  });

  return { loans, payments };
};

/* ========================= 5. FETCH FUNCTIONS ========================= */
// Report data layer.
// While USE_MOCK is true everything is calculated from dummy data using the SAME
// rules the backend will use. Switching to the database later = set USE_MOCK to false
// (the API responses will have exactly these shapes).

// ---------- one collection date (internal helper for the mock) ----------
const mockOneDate = (date, { loans, payments }) => {
  const dayName = weekdayOf(date) === 1 ? "MONDAY" : "WEDNESDAY";
  const today = todayISO();
  const paid = [];
  const pending = [];

  loans
    .filter(
      (loan) => loan.collectionDay === dayName && loan.status === "ACTIVE",
    )
    .forEach((loan) => {
      const offset = diffDays(date, loan.startDate);
      if (offset < 0 || offset % 7 !== 0) return;

      const installmentNo = offset / 7 + 1;
      if (installmentNo > loan.durationWeeks) return;

      const payment = payments.find(
        (p) => p.loanId === loan.loanId && p.installmentNo === installmentNo,
      );

      const base = {
        loanId: loan.loanId,
        loanNo: loan.loanNo,
        day: dayName,
        dueDate: date,
        installmentNo,
        customer: loan.customer,
        guarantor: loan.guarantor,
      };

      if (payment) {
        paid.push({
          ...base,
          paymentDate: payment.paymentDate,
          mode: payment.paymentMode,
          installmentAmount: payment.installmentAmount,
          penaltyAmount: payment.penaltyAmount,
          gpayCharge: payment.gpayCharge,
          amountPaid: payment.amountPaid,
        });
      } else {
        const earlierMissed = Array.from(
          { length: installmentNo - 1 },
          (_, k) => k + 1,
        ).filter(
          (n) =>
            !payments.some(
              (p) => p.loanId === loan.loanId && p.installmentNo === n,
            ),
        ).length;

        pending.push({
          ...base,
          amountDue: loan.weeklyAmount,
          earlierMissed,
          penaltyApplies: date < today,
        });
      }
    });

  return { paid, pending };
};

// ---------- every Monday/Wednesday between two dates (internal helper for the mock) ----------
const mockRange = (from, lastDate, data) => {
  const dates = [];
  const paid = [];
  const pending = [];

  for (
    let d = from, guard = 0;
    d <= lastDate && guard < 400;
    d = addDays(d, 1), guard++
  ) {
    if (!isCollectionDay(d)) continue;
    dates.push(d);
    const day = mockOneDate(d, data);
    paid.push(...day.paid);
    pending.push(...day.pending);
  }

  const byNewest = (a, b) =>
    a.dueDate < b.dueDate
      ? 1
      : a.dueDate > b.dueDate
        ? -1
        : a.customer.serialNo.localeCompare(b.customer.serialNo);
  paid.sort(byNewest);
  pending.sort(byNewest);

  return { dates, paid, pending };
};

const sumOf = (rows, key) =>
  rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);

// ---------- COLLECTIONS for any From - To range (a day, week, month or custom) ----------
// Returns raw rows only. Totals / search / grouping are calculated in reportCalc.js,
// so the dummy data and the future API behave exactly the same.
export const fetchCollectionsReport = async (from, to) => {
  if (!USE_MOCK) {
    const res = await api.get("/api/reports/collections", {
      params: { from, to },
    });
    return res.data.data;
  }

  const data = buildMockData();
  const today = todayISO();
  const effectiveTo = to > today ? today : to; // future dates are not collectable yet

  const { dates, paid, pending } = mockRange(from, effectiveTo, data);

  const disbursements = data.loans
    .filter((l) => l.disbursedOn >= from && l.disbursedOn <= effectiveTo)
    .map((l) => ({
      loanNo: l.loanNo,
      disbursedOn: l.disbursedOn,
      disbursedAmount: l.disbursedAmount,
      upfrontInterestAmount: l.upfrontInterestAmount,
    }));

  return { from, to, effectiveTo, dates, paid, pending, disbursements };
};

// ---------- NEW CUSTOMERS who joined between From - To ----------
export const fetchNewCustomersReport = async (from, to) => {
  if (!USE_MOCK) {
    const res = await api.get("/api/reports/new-customers", {
      params: { from, to },
    });
    return res.data.data;
  }

  const { loans, payments } = buildMockData();
  const rows = loans
    .filter((l) => l.customerJoinedOn >= from && l.customerJoinedOn <= to)
    .map((l) => {
      const paidSoFar = payments.filter((p) => p.loanId === l.loanId);
      const receivedAmount = sumOf(paidSoFar, "installmentAmount");

      return {
        loanId: l.loanId,
        serialNo: l.customer.serialNo,
        name: l.customer.name,
        phone: l.customer.phone,
        day: l.collectionDay,
        joinedOn: l.customerJoinedOn,
        loanNo: l.loanNo,
        principalAmount: l.principalAmount,
        upfrontInterestAmount: l.upfrontInterestAmount,
        disbursedAmount: l.disbursedAmount,
        startDate: l.startDate,
        guarantor: l.guarantor,

        // repayment so far (received vs yet to receive)
        durationWeeks: l.durationWeeks,
        installmentsPaid: paidSoFar.length,
        receivedAmount,
        balanceAmount: Math.max(
          l.weeklyAmount * l.durationWeeks - receivedAmount,
          0,
        ),
      };
    })
    .sort((a, b) => (a.joinedOn < b.joinedOn ? 1 : -1));

  return { from, to, rows };
};

// ---------- NOT PAID: installments due between From - To that are still unpaid ----------
// Only dates BEFORE today are overdue (an installment due today is still "pending").
// One row per unpaid installment + a per-date count of how many were due / paid.
export const fetchNotPaidReport = async (from, to) => {
  if (!USE_MOCK) {
    const res = await api.get("/api/reports/not-paid", {
      params: { from, to },
    });
    return res.data.data;
  }

  const data = buildMockData();
  const today = todayISO();
  const lastOverdueDate = addDays(today, -1);
  const effectiveTo = to > lastOverdueDate ? lastOverdueDate : to;

  const { dates, paid, pending } = mockRange(from, effectiveTo, data);

  const rows = pending.map((row) => ({
    ...row,
    daysOverdue: diffDays(today, row.dueDate),
    penalty: RULES.PENALTY,
    payableWithPenalty: row.amountDue + RULES.PENALTY,
  }));

  const dateSummary = [...dates].reverse().map((date) => {
    const paidOnDate = paid.filter((r) => r.dueDate === date);
    const pendingOnDate = pending.filter((r) => r.dueDate === date);
    return {
      date,
      due: paidOnDate.length + pendingOnDate.length,
      paidCount: paidOnDate.length,
      paidAmount: sumOf(paidOnDate, "installmentAmount"),
      notPaidCount: pendingOnDate.length,
      notPaidAmount: sumOf(pendingOnDate, "amountDue"),
    };
  });

  return { asOf: today, from, to, effectiveTo, dates: dateSummary, rows };
};
