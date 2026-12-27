// Search, totals, date grouping and the consolidated summary for the report screens and the PDFs.
// Everything is calculated from the raw rows, so a search automatically
// updates the totals and the PDF shows exactly what is on screen.
import { formatCurrency as formatMoney, formatDate } from "./ReportData.jsx";

const sum = (rows, key) =>
  rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);

// ---------- SEARCH (matches ANY field of a row) ----------
const flatten = (value, out = []) => {
  if (value === null || value === undefined) return out;
  if (typeof value === "object")
    Object.values(value).forEach((v) => flatten(v, out));
  else out.push(String(value));
  return out;
};

const DATE_FIELDS = [
  "dueDate",
  "paymentDate",
  "joinedOn",
  "startDate",
  "oldestDueDate",
];

export const rowMatches = (row, query) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const parts = flatten(row);
  DATE_FIELDS.forEach((key) => row[key] && parts.push(formatDate(row[key])));
  if (row.penaltyAmount > 0) parts.push("penalty late");
  if (row.mode === "GPAY") parts.push("gpay");
  if (row.mode === "CASH") parts.push("cash");

  const text = parts.join(" | ").toLowerCase();
  const compact = text.replace(/\s+/g, ""); // lets "9840111001" match "98401 11001"

  // every word typed must be found somewhere in the row
  return q
    .split(/\s+/)
    .every((term) => text.includes(term) || compact.includes(term));
};

export const filterRows = (rows, query) =>
  rows.filter((row) => rowMatches(row, query));

// ---------- COLLECTIONS ----------
export const summarizeCollections = (paid, pending) => ({
  due: paid.length + pending.length,
  paidCount: paid.length,
  pendingCount: pending.length,
  collectedTotal: sum(paid, "amountPaid"),
  installmentTotal: sum(paid, "installmentAmount"),
  pendingAmount: sum(pending, "amountDue"),
  penaltyCount: paid.filter((r) => r.penaltyAmount > 0).length,
  penaltyTotal: sum(paid, "penaltyAmount"),
  gpayCount: paid.filter((r) => r.mode === "GPAY").length,
  gpayExtraTotal: sum(paid, "gpayCharge"),
});

// one block per collection date (newest first) - the numbers AND the paid / pending rows of that date
export const breakdownByDate = (paid, pending) => {
  const dates = [...new Set([...paid, ...pending].map((r) => r.dueDate))]
    .sort()
    .reverse();
  return dates.map((date) => {
    const p = paid.filter((r) => r.dueDate === date);
    const n = pending.filter((r) => r.dueDate === date);
    return {
      date,
      due: p.length + n.length,
      paidCount: p.length,
      pendingCount: n.length,
      installmentTotal: sum(p, "installmentAmount"),
      pendingAmount: sum(n, "amountDue"),
      collected: sum(p, "amountPaid"),
      penaltyTotal: sum(p, "penaltyAmount"),
      gpayExtra: sum(p, "gpayCharge"),
      paidRows: p,
      pendingRows: n,
    };
  });
};

export const moneyBlock = (summary, disbursements) => ({
  in: {
    total: summary.collectedTotal,
    installments: summary.installmentTotal,
    penalties: summary.penaltyTotal,
    gpayCharges: summary.gpayExtraTotal,
  },
  out: {
    loansCount: disbursements.length,
    disbursed: sum(disbursements, "disbursedAmount"),
    upfrontRetained: sum(disbursements, "upfrontInterestAmount"),
  },
});

// ---------- NOT PAID ----------
export const summarizeNotPaid = (rows) => ({
  customers: new Set(rows.map((r) => r.loanId)).size,
  notPaidCount: rows.length,
  overdueAmount: sum(rows, "amountDue"),
  penaltyTotal: sum(rows, "penalty"),
  payableWithPenalty: sum(rows, "payableWithPenalty"),
});

// one block per collection date (newest first).
// `dateInfo` = the report's per-date counts (due / paid). They describe the whole date, so they are
// only shown when no search is active (a search only keeps some of the rows).
export const notPaidByDate = (rows, dateInfo, searching) => {
  const dates = [...new Set(rows.map((r) => r.dueDate))].sort().reverse();
  return dates.map((date) => {
    const list = rows.filter((r) => r.dueDate === date);
    const info = searching ? null : dateInfo.find((d) => d.date === date);
    return {
      date,
      rows: list,
      notPaidCount: list.length,
      notPaidAmount: sum(list, "amountDue"),
      payable: sum(list, "payableWithPenalty"),
      due: info ? info.due : null,
      paidCount: info ? info.paidCount : null,
    };
  });
};

// ---------- NEW CUSTOMERS ----------
export const summarizeNewCustomers = (rows) => ({
  customers: rows.length,
  monday: rows.filter((r) => r.day === "MONDAY").length,
  wednesday: rows.filter((r) => r.day === "WEDNESDAY").length,
  principal: sum(rows, "principalAmount"),
  disbursed: sum(rows, "disbursedAmount"),
  upfront: sum(rows, "upfrontInterestAmount"),
  installmentsPaid: sum(rows, "installmentsPaid"),
  installmentsLeft: rows.reduce(
    (t, r) =>
      t + Math.max((r.durationWeeks || 0) - (r.installmentsPaid || 0), 0),
    0,
  ),
  receivedAmount: sum(rows, "receivedAmount"),
  balanceAmount: sum(rows, "balanceAmount"),
});

// one block per joining date (newest first)
export const newCustomersByDate = (rows) => {
  const dates = [...new Set(rows.map((r) => r.joinedOn))].sort().reverse();
  return dates.map((date) => {
    const list = rows.filter((r) => r.joinedOn === date);
    return {
      date,
      rows: list,
      customers: list.length,
      principal: sum(list, "principalAmount"),
      disbursed: sum(list, "disbursedAmount"),
    };
  });
};

// ---------- CONSOLIDATED (the "up to now we received X, we still have to receive Y" block) ----------
// Each item: { key, label, count, unit, amount, tone, note }. The screen and the PDF both read these.
const percentOf = (part, whole) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0;

export const consolidateCollections = (summary) => ({
  percent: percentOf(summary.paidCount, summary.due),
  percentLabel: "of installments received",
  items: [
    {
      key: "total",
      label: "Total to receive",
      count: summary.due,
      unit: "installments",
      amount: summary.installmentTotal + summary.pendingAmount,
      tone: "slate",
      note: "everything that fell due in this period",
    },
    {
      key: "received",
      label: "Received so far",
      count: summary.paidCount,
      unit: "installments",
      amount: summary.installmentTotal,
      tone: "emerald",
      note: `plus ${formatMoney(summary.penaltyTotal + summary.gpayExtraTotal)} penalty & GPay = ${formatMoney(summary.collectedTotal)} collected`,
    },
    {
      key: "yet",
      label: "Yet to receive",
      count: summary.pendingCount,
      unit: "installments",
      amount: summary.pendingAmount,
      tone: "amber",
      note: "still pending",
    },
  ],
});

export const consolidateNotPaid = (rows, dateInfo, searching) => {
  const summary = summarizeNotPaid(rows);
  const notPaid = {
    key: "yet",
    label: "Not paid (yet to receive)",
    count: summary.notPaidCount,
    unit: "installments",
    amount: summary.overdueAmount,
    tone: "amber",
    note: `${summary.customers} customer${summary.customers === 1 ? "" : "s"}`,
  };
  const withPenalty = {
    key: "penalty",
    label: "Payable incl. penalty",
    count: summary.notPaidCount,
    unit: "installments",
    amount: summary.payableWithPenalty,
    tone: "red",
    note: `${formatMoney(summary.penaltyTotal)} penalty added`,
  };

  // a search only keeps some rows, so "received" / "total" would not match - show not paid only
  if (searching)
    return { percent: null, percentLabel: "", items: [notPaid, withPenalty] };

  const due = dateInfo.reduce((t, d) => t + d.due, 0);
  const paidCount = dateInfo.reduce((t, d) => t + d.paidCount, 0);
  const paidAmount = dateInfo.reduce((t, d) => t + d.paidAmount, 0);

  return {
    percent: percentOf(paidCount, due),
    percentLabel: "of installments received",
    items: [
      {
        key: "total",
        label: "Total due in this period",
        count: due,
        unit: "installments",
        amount: paidAmount + summary.overdueAmount,
        tone: "slate",
        note: "installments that fell due before today",
      },
      {
        key: "received",
        label: "Received so far",
        count: paidCount,
        unit: "installments",
        amount: paidAmount,
        tone: "emerald",
        note: "paid on time or late",
      },
      notPaid,
      withPenalty,
    ],
  };
};

export const consolidateNewCustomers = (summary) => ({
  percent: percentOf(
    summary.receivedAmount,
    summary.receivedAmount + summary.balanceAmount,
  ),
  percentLabel: "of their repayment received",
  items: [
    {
      key: "customers",
      label: "New customers",
      count: summary.customers,
      unit: "customers",
      amount: summary.principal,
      tone: "slate",
      note: `loan amount · Monday ${summary.monday} / Wednesday ${summary.wednesday}`,
    },
    {
      key: "given",
      label: "Cash given",
      count: summary.customers,
      unit: "loans",
      amount: summary.disbursed,
      tone: "slate",
      note: `after ${formatMoney(summary.upfront)} upfront amount retained`,
    },
    {
      key: "received",
      label: "Received so far",
      count: summary.installmentsPaid,
      unit: "installments",
      amount: summary.receivedAmount,
      tone: "emerald",
      note: "installments paid by these customers",
    },
    {
      key: "yet",
      label: "Yet to receive",
      count: summary.installmentsLeft,
      unit: "installments",
      amount: summary.balanceAmount,
      tone: "amber",
      note: "remaining on these loans",
    },
  ],
});
