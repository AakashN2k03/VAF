import {
  getCustomerById,
  getCustomerOptions,
  getCustomersForReports,
  getLoansForReports,
} from "../repositories/reportRepository.js";
import { GPAY_CHARGE, PENALTY_PER_LATE_WEEK } from "../config/reportRules.js";
import {
  addDays,
  diffDays,
  formatDate,
  toISTDate,
  todayIST,
  weekdayName,
} from "../utils/dateUtils.js";

/*
  Every report is returned in the same shape, so the dashboard preview, the PDF and the
  Excel file all show exactly the same data:

  {
    type, title, period, generatedOn,
    details:  [{ label, value }],                          (customer statement only)
    cards:    [{ label, value, format, note }],            the big totals
    chart:    { title, format, items: [{ label, value, note, pending }] } or null
    sections: [{ title, sheet, columns, rows, totals, emptyText }],
    notes:    [text],
  }

  Column formats: text, money, number, date
*/

// ==========================================
// RATES FOR OLD PAYMENTS
// ==========================================

// Only used for old payments that have no saved breakdown.
// BEFORE you change a rate in config/reportRules.js: replace the two names below with
// the old numbers, then add a new line with the start date of the new rates.
// Keep the oldest line first. Example:
//   { from: "2000-01-01", penalty: 30, gpayCharge: 20 },
//   { from: "2027-04-01", penalty: 50, gpayCharge: 50 },
const RATE_HISTORY = [
  { from: "2000-01-01", penalty: PENALTY_PER_LATE_WEEK, gpayCharge: GPAY_CHARGE },
];

const rateOn = (date) =>
  RATE_HISTORY.findLast((rate) => rate.from <= date) ?? RATE_HISTORY[0];

// ==========================================
// SMALL HELPERS
// ==========================================

const sum = (rows, key) =>
  Number(rows.reduce((total, row) => total + (row[key] || 0), 0).toFixed(2));

const toPaise = (value) => Math.round(Number(value) * 100);

const countText = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const dayName = (day) => (day === "MONDAY" ? "Monday" : "Wednesday");

const guarantorText = (guarantor) => {
  if (!guarantor) return "-";
  const relation = guarantor.relation ? ` (${guarantor.relation})` : "";
  return `${guarantor.name}${relation}, ${guarantor.phone}`;
};

const col = (key, label, format = "text") => ({ key, label, format });

const byCard = (a, b) =>
  a.card.localeCompare(b.card, undefined, { numeric: true });

const isBetween = (date, from, to) => (!from || date >= from) && date <= to;

const periodText = (from, to, day) => {
  let text = `Till ${formatDate(to)}`;
  if (from) {
    text =
      from === to
        ? `${weekdayName(from)}, ${formatDate(from)}`
        : `${formatDate(from)} to ${formatDate(to)}`;
  }
  return day === "ALL" ? text : `${text}, ${dayName(day)} customers only`;
};

const CHARGES_NOTE = "Collected is the instalment amount. Penalty and GPay charge are shown separately.";

const OLD_PAYMENT_NOTE =
  "For older payments, penalty is counted only on the payment that completes a week. A week that is still partly paid can show a penalty in the pending list but not on the payment.";

const oldPaymentNotes = (payments) =>
  payments.some((payment) => payment.estimated) ? [OLD_PAYMENT_NOTE] : [];

// ==========================================
// LOAN CALCULATIONS
// ==========================================

// Work out which weeks of a loan are paid, which are not, and the charges on each payment.
// Payments are applied in the order they were recorded (the repository sorts them),
// and always clear the oldest unpaid week first.
// Amounts are added up in paise so that decimals never drift.
const prepareLoan = (loan) => {
  const weekly = toPaise(loan.weeklyAmount);
  // weekly x weeks can differ from the principal by a few paise because of rounding
  const repayable = Math.min(
    weekly * loan.durationWeeks,
    toPaise(loan.principalAmount),
  );
  const startDate = toISTDate(loan.startDate);

  const weeks = Array.from({ length: loan.durationWeeks }, (_, i) => {
    const due = i + 1 < loan.durationWeeks ? weekly : repayable - weekly * i;
    return {
      weekNo: i + 1,
      dueDate: addDays(startDate, i * 7),
      due, // amount to pay this week
      left: due, // amount still not paid
      parts: [], // what was paid towards this week, and on which date
    };
  });

  let balance = repayable;
  let current = 0; // first week that is not fully paid

  const payments = loan.payments.map((payment) => {
    const date = toISTDate(payment.paymentDate);
    // older payments may not have the breakdown saved (value is 0)
    const hasBreakdown = Number(payment.installmentAmountPaid) > 0;
    const installmentPaid = hasBreakdown
      ? payment.installmentAmountPaid
      : payment.amountPaid;
    const rate = rateOn(date);
    let money = toPaise(installmentPaid);
    let firstWeek = null;
    let lastWeek = null;
    let lateWeeks = 0;

    balance -= money;

    while (money > 0 && current < weeks.length) {
      const week = weeks[current];
      const used = Math.min(money, week.left);
      firstWeek ??= week.weekNo;
      lastWeek = week.weekNo;
      week.left -= used;
      money -= used;
      week.parts.push({ date, paise: used });

      if (week.left > 0) break;
      if (date > week.dueDate) lateWeeks += 1;
      current += 1;
    }

    return {
      date,
      week: firstWeek === lastWeek ? `${firstWeek ?? "-"}` : `${firstWeek}-${lastWeek}`,
      mode: payment.paymentMode === "GPAY" ? "GPay" : "Cash",
      amount: Number(installmentPaid),
      lateWeeks,
      estimated: !hasBreakdown,
      penalty: hasBreakdown
        ? Number(payment.lateFeePaid)
        : lateWeeks * rate.penalty,
      gpayCharge: hasBreakdown
        ? Number(payment.onlineCharge)
        : payment.paymentMode === "GPAY" ? rate.gpayCharge : 0,
      balanceAfter: Math.max(balance, 0) / 100,
      collectedBy: payment.collectedBy.name,
    };
  });

  const unsettled = Math.max(balance, 0) / 100;

  return {
    loanNo: loan.loanNo,
    status: loan.status,
    // cancelled loans and deleted customers are left out of every list except money received
    isListed: loan.status !== "CANCELLED" && !loan.customer.isDeleted,
    card: loan.customer.serialNo,
    name: loan.customer.name,
    phone: loan.customer.phone,
    day: loan.customer.collectionDay,
    guarantor: guarantorText(loan.customer.guarantees[0]),
    givenOn: toISTDate(loan.createdAt),
    givenBy: loan.createdBy.name,
    startDate,
    endDate: toISTDate(loan.endDate),
    principal: Number(loan.principalAmount),
    interest: Number(loan.upfrontInterestAmount),
    cashGiven: Number(loan.disbursedAmount),
    weekly: Number(loan.weeklyAmount),
    durationWeeks: loan.durationWeeks,
    repayable: repayable / 100,
    weeksPaid: current,
    paid: sum(payments, "amount"),
    // only an active loan is still owed money, a closed loan's remainder is written off
    balance: loan.status === "ACTIVE" ? unsettled : 0,
    writtenOff: loan.status === "COMPLETED" ? unsettled : 0,
    payments,
    unpaidWeeks: weeks
      .filter((week) => week.left > 0)
      .map((week) => ({ ...week, amount: week.left / 100 })),
    weeks,
  };
};

const loadLoans = async (day = "ALL", where = {}) => {
  const loans = (await getLoansForReports(where)).map(prepareLoan);
  return day === "ALL" ? loans : loans.filter((loan) => loan.day === day);
};

// A closed loan has nothing pending for waived weeks, so only its paid weeks count
const countableWeeks = (loan) =>
  loan.status === "ACTIVE"
    ? loan.weeks
    : loan.weeks.filter((week) => week.left === 0);

// Paise that were still unpaid on a week at the end of the given date
const leftAsOf = (week, date) =>
  week.parts
    .filter((part) => part.date <= date)
    .reduce((left, part) => left - part.paise, week.due);

// One row per loan that had unpaid weeks, due between the two dates, on the asOf date
const getPendingRows = (loans, from, to, asOf) =>
  loans
    .filter((loan) => loan.isListed)
    .map((loan) => {
      const weeks = countableWeeks(loan).map((week) => ({
        dueDate: week.dueDate,
        amount: leftAsOf(week, asOf) / 100,
      }));
      const unpaid = weeks.filter(
        (week) => week.amount > 0 && isBetween(week.dueDate, from, to),
      );
      if (unpaid.length === 0) return null;

      const lateWeeks = unpaid.filter((week) => week.dueDate < asOf).length;
      const amount = sum(unpaid, "amount");
      const penalty = lateWeeks * rateOn(asOf).penalty;

      return {
        card: loan.card,
        name: loan.name,
        phone: loan.phone,
        guarantor: loan.guarantor,
        day: dayName(loan.day),
        weeks: unpaid.length,
        oldestDue: unpaid[0].dueDate,
        daysOverdue: diffDays(asOf, unpaid[0].dueDate),
        amount,
        penalty,
        total: amount + penalty,
        balance: sum(weeks, "amount"),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.daysOverdue - a.daysOverdue || byCard(a, b));

const pendingSection = (rows, title, emptyText) => ({
  title,
  sheet: "Not paid",
  columns: [
    col("card", "Card"),
    col("name", "Customer"),
    col("phone", "Phone"),
    col("weeks", "Weeks not paid", "number"),
    col("oldestDue", "Oldest due date", "date"),
    col("daysOverdue", "Days overdue", "number"),
    col("amount", "Pending amount", "money"),
    col("penalty", "Penalty", "money"),
    col("total", "To collect", "money"),
    col("balance", "Full loan balance", "money"),
    col("day", "Day"),
    col("guarantor", "Guarantor"),
  ],
  rows,
  totals: {
    weeks: sum(rows, "weeks"),
    amount: sum(rows, "amount"),
    penalty: sum(rows, "penalty"),
    total: sum(rows, "total"),
    balance: sum(rows, "balance"),
  },
  emptyText,
});

// ==========================================
// 1. COLLECTIONS
// ==========================================

const collectionsReport = async ({ from, to, day }, today) => {
  const loans = await loadLoans(day);
  const lastDate = to > today ? today : to; // future weeks are not due yet

  // Money received in the period
  const rows = loans
    .flatMap((loan) =>
      loan.payments
        .filter((payment) => isBetween(payment.date, from, to))
        .map((payment) => ({
          date: payment.date,
          card: loan.card,
          name: loan.name,
          phone: loan.phone,
          day: dayName(loan.day),
          week: payment.week === "-" ? "-" : `${payment.week} of ${loan.durationWeeks}`,
          mode: payment.mode,
          collectedBy: payment.collectedBy,
          amount: payment.amount,
          penalty: payment.penalty,
          gpayCharge: payment.gpayCharge,
          total: payment.amount + payment.penalty + payment.gpayCharge,
          lateWeeks: payment.lateWeeks,
          estimated: payment.estimated,
        })),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || byCard(a, b));

  // Totals for each day
  const dayRows = [...new Set(rows.map((row) => row.date))].map((date) => {
    const list = rows.filter((row) => row.date === date);
    return {
      date,
      payments: list.length,
      // money actually received, including penalty and GPay charge
      cash: sum(list.filter((row) => row.mode === "Cash"), "total"),
      gpay: sum(list.filter((row) => row.mode === "GPay"), "total"),
      amount: sum(list, "amount"),
      penalty: sum(list, "penalty"),
      gpayCharge: sum(list, "gpayCharge"),
      total: sum(list, "total"),
    };
  });

  // Weeks that fell due in the period: how much was paid by the end of the period
  const dueWeeks = loans
    .filter((loan) => loan.isListed)
    .flatMap((loan) =>
      countableWeeks(loan)
        .filter((week) => isBetween(week.dueDate, from, lastDate))
        .map((week) => ({
          due: week.due / 100,
          left: leftAsOf(week, lastDate) / 100,
        })),
    );
  const notPaid = dueWeeks.filter((week) => week.left > 0);
  const notPaidAmount = sum(notPaid, "left");

  const gpayCount = rows.filter((row) => row.mode === "GPay").length;

  return {
    title: "Collections Report",
    period: periodText(from, to, day),
    cards: [
      {
        label: "Collected",
        value: sum(rows, "amount"),
        format: "money",
        note: countText(rows.length, "payment"),
      },
      {
        label: "Penalty",
        value: sum(rows, "penalty"),
        format: "money",
        note: countText(sum(rows, "lateWeeks"), "late week"),
      },
      {
        label: "GPay charge",
        value: sum(rows, "gpayCharge"),
        format: "money",
        note: countText(gpayCount, "GPay payment"),
      },
      {
        label: "Total with charges",
        value: sum(rows, "total"),
        format: "money",
        note: "Collected + penalty + GPay charge",
      },
    ],
    chart: dueWeeks.length
      ? {
          title: "Weekly amounts that fell due in this period",
          format: "money",
          items: [
            {
              label: "Paid",
              value: Number((sum(dueWeeks, "due") - notPaidAmount).toFixed(2)),
              note: countText(dueWeeks.length - notPaid.length, "instalment"),
            },
            {
              label: "Not paid",
              value: notPaidAmount,
              note: countText(notPaid.length, "instalment"),
              pending: true,
            },
          ],
        }
      : null,
    sections: [
      {
        title: "Total for each day",
        sheet: "Day totals",
        columns: [
          col("date", "Payment date", "date"),
          col("payments", "Payments", "number"),
          col("cash", "Cash received", "money"),
          col("gpay", "GPay received", "money"),
          col("amount", "Collected", "money"),
          col("penalty", "Penalty", "money"),
          col("gpayCharge", "GPay charge", "money"),
          col("total", "Total with charges", "money"),
        ],
        rows: dayRows,
        totals: {
          payments: sum(dayRows, "payments"),
          cash: sum(dayRows, "cash"),
          gpay: sum(dayRows, "gpay"),
          amount: sum(dayRows, "amount"),
          penalty: sum(dayRows, "penalty"),
          gpayCharge: sum(dayRows, "gpayCharge"),
          total: sum(dayRows, "total"),
        },
        emptyText: "No payments received in this period.",
      },
      {
        title: "Who paid",
        sheet: "Paid",
        columns: [
          col("date", "Paid on", "date"),
          col("card", "Card"),
          col("name", "Customer"),
          col("phone", "Phone"),
          col("week", "Week"),
          col("mode", "Mode"),
          col("amount", "Collected", "money"),
          col("penalty", "Penalty", "money"),
          col("gpayCharge", "GPay charge", "money"),
          col("total", "Total", "money"),
          col("day", "Day"),
          col("collectedBy", "Collected by"),
        ],
        rows,
        totals: {
          amount: sum(rows, "amount"),
          penalty: sum(rows, "penalty"),
          gpayCharge: sum(rows, "gpayCharge"),
          total: sum(rows, "total"),
        },
        emptyText: "No payments received in this period.",
      },
      pendingSection(
        getPendingRows(loans, from, lastDate, lastDate),
        "Who had not paid by the end of this period",
        "Nobody was pending for this period.",
      ),
    ],
    notes: [
      CHARGES_NOTE,
      "Cash received and GPay received include penalty and GPay charge.",
      `Paid and not paid are shown as they stood on ${formatDate(lastDate)}.`,
      ...oldPaymentNotes(rows),
    ],
  };
};

// ==========================================
// 2. PENDING PAYMENTS
// ==========================================

const pendingReport = async ({ from, to, day }, today) => {
  const loans = await loadLoans(day);
  const lastDate = !to || to > today ? today : to;
  // this is a list to collect from, so it is always as of today
  const rows = getPendingRows(loans, from, lastDate, today);

  const groups = [
    { label: "1 week", test: (row) => row.weeks === 1 },
    { label: "2-3 weeks", test: (row) => row.weeks === 2 || row.weeks === 3 },
    { label: "4 weeks or more", test: (row) => row.weeks >= 4 },
  ].map(({ label, test }) => {
    const list = rows.filter(test);
    return {
      label,
      value: sum(list, "amount"),
      note: countText(list.length, "customer"),
      pending: true,
    };
  });

  // a period that has not started yet has nothing due
  const notStarted = from && from > lastDate;

  return {
    title: "Pending Payments Report",
    period: notStarted
      ? periodText(from, to, day)
      : periodText(from, lastDate, day),
    cards: [
      {
        label: "Customers to pay",
        value: rows.length,
        format: "number",
        note: countText(sum(rows, "weeks"), "unpaid week"),
      },
      { label: "Pending amount", value: sum(rows, "amount"), format: "money" },
      {
        label: "Penalty",
        value: sum(rows, "penalty"),
        format: "money",
        note: `₹${rateOn(today).penalty} for each late week`,
      },
      {
        label: "Total to collect",
        value: sum(rows, "total"),
        format: "money",
        note: "Pending + penalty",
      },
    ],
    chart: rows.length
      ? {
          title: "Pending amount by number of weeks not paid",
          format: "money",
          items: groups,
        }
      : null,
    sections: [
      pendingSection(
        rows,
        "Who has to pay (longest overdue first)",
        "Nobody is pending for this period.",
      ),
    ],
    notes: [
      `Weeks that are due after ${formatDate(today)} are not included. 0 days overdue means the payment is due today.`,
      `Penalty (₹${rateOn(today).penalty} for each late week) is calculated from the due date. A GPay charge of ₹${rateOn(today).gpayCharge} is extra if the customer pays by GPay.`,
    ],
  };
};

// ==========================================
// 3. NEW CUSTOMERS
// ==========================================

const newCustomersReport = async ({ from, to, day }) => {
  const customers = await getCustomersForReports();

  const rows = customers
    .map((customer) => {
      const loan = customer.loans[0];
      return {
        joinedOn: toISTDate(customer.createdAt),
        card: customer.serialNo,
        name: customer.name,
        phone: customer.phone,
        collectionDay: customer.collectionDay,
        day: dayName(customer.collectionDay),
        guarantor: guarantorText(customer.guarantees[0]),
        addedBy: customer.createdBy.name,
        loanNo: loan ? loan.loanNo : "No loan yet",
        principal: loan ? Number(loan.principalAmount) : null,
        cashGiven: loan ? Number(loan.disbursedAmount) : null,
        firstDue: loan ? toISTDate(loan.startDate) : null,
      };
    })
    .filter(
      (row) =>
        isBetween(row.joinedOn, from, to) &&
        (day === "ALL" || row.collectionDay === day),
    );

  const withLoan = rows.filter((row) => row.principal !== null);
  const countDay = (name) => rows.filter((row) => row.collectionDay === name).length;

  return {
    title: "New Customers Report",
    period: periodText(from, to, day),
    cards: [
      { label: "New customers", value: rows.length, format: "number" },
      {
        label: "Took a loan",
        value: withLoan.length,
        format: "number",
        note: `${rows.length - withLoan.length} with no loan yet`,
      },
      { label: "Loan amount", value: sum(rows, "principal"), format: "money" },
      { label: "Cash given", value: sum(rows, "cashGiven"), format: "money" },
    ],
    chart:
      rows.length && day === "ALL"
        ? {
            title: "New customers by collection day",
            format: "number",
            items: [
              { label: "Monday", value: countDay("MONDAY") },
              { label: "Wednesday", value: countDay("WEDNESDAY") },
            ],
          }
        : null,
    sections: [
      {
        title: "New customers",
        sheet: "New customers",
        columns: [
          col("joinedOn", "Joined on", "date"),
          col("card", "Card"),
          col("name", "Customer"),
          col("phone", "Phone"),
          col("day", "Day"),
          col("guarantor", "Guarantor"),
          col("loanNo", "Loan no"),
          col("firstDue", "First due date", "date"),
          col("principal", "Loan amount", "money"),
          col("cashGiven", "Cash given", "money"),
        ],
        rows,
        totals: {
          principal: sum(rows, "principal"),
          cashGiven: sum(rows, "cashGiven"),
        },
        emptyText: "No new customers in this period.",
      },
    ],
    notes: [],
  };
};

// ==========================================
// 4. LOANS GIVEN
// ==========================================

const loansGivenReport = async ({ from, to, day }) => {
  const rows = (await loadLoans(day))
    .filter((loan) => loan.isListed && isBetween(loan.givenOn, from, to))
    .map((loan) => ({ ...loan, day: dayName(loan.day) }))
    .sort((a, b) => b.givenOn.localeCompare(a.givenOn) || byCard(a, b));

  return {
    title: "Loans Given Report",
    period: periodText(from, to, day),
    cards: [
      { label: "Loans given", value: rows.length, format: "number" },
      { label: "Loan amount", value: sum(rows, "principal"), format: "money" },
      { label: "Cash given", value: sum(rows, "cashGiven"), format: "money" },
      { label: "Upfront interest", value: sum(rows, "interest"), format: "money" },
    ],
    chart: rows.length
      ? {
          title: "How the loan amount is split",
          format: "money",
          items: [
            { label: "Cash given", value: sum(rows, "cashGiven") },
            { label: "Upfront interest", value: sum(rows, "interest") },
          ],
        }
      : null,
    sections: [
      {
        title: "Loans given",
        sheet: "Loans given",
        columns: [
          col("givenOn", "Given on", "date"),
          col("loanNo", "Loan no"),
          col("card", "Card"),
          col("name", "Customer"),
          col("phone", "Phone"),
          col("day", "Day"),
          col("startDate", "First due", "date"),
          col("endDate", "Last due", "date"),
          col("durationWeeks", "Weeks", "number"),
          col("weekly", "Weekly", "money"),
          col("principal", "Loan amount", "money"),
          col("interest", "Upfront interest", "money"),
          col("cashGiven", "Cash given", "money"),
        ],
        rows: rows.map(({ payments, weeks, unpaidWeeks, ...row }) => row),
        totals: {
          principal: sum(rows, "principal"),
          interest: sum(rows, "interest"),
          cashGiven: sum(rows, "cashGiven"),
        },
        emptyText: "No loans given in this period.",
      },
    ],
    notes: [],
  };
};

// ==========================================
// 5. LOAN PAYMENT STATUS
// ==========================================

const getOverdue = (loan, today) =>
  loan.status === "ACTIVE"
    ? sum(loan.unpaidWeeks.filter((week) => week.dueDate < today), "amount")
    : 0;

const getLoanState = (loan, overdue) => {
  if (loan.writtenOff > 0) return "Closed";
  if (loan.balance === 0) return "Fully paid";
  return overdue > 0 ? "Overdue" : "On time";
};

const STATE_ORDER = ["Overdue", "On time", "Closed", "Fully paid"];

const loanStatusReport = async ({ day }, today) => {
  const rows = (await loadLoans(day))
    .filter((loan) => loan.isListed)
    .map((loan) => {
      const overdue = getOverdue(loan, today);
      return {
        loanNo: loan.loanNo,
        card: loan.card,
        name: loan.name,
        phone: loan.phone,
        day: dayName(loan.day),
        state: getLoanState(loan, overdue),
        weeksPaid: `${loan.weeksPaid} of ${loan.durationWeeks}`,
        endDate: loan.endDate,
        weekly: loan.weekly,
        principal: loan.principal,
        paid: loan.paid,
        balance: loan.balance,
        writtenOff: loan.writtenOff,
        overdue,
      };
    })
    .sort(
      (a, b) =>
        STATE_ORDER.indexOf(a.state) - STATE_ORDER.indexOf(b.state) ||
        b.overdue - a.overdue ||
        byCard(a, b),
    );

  const countState = (state) => rows.filter((row) => row.state === state).length;
  const writtenOff = sum(rows, "writtenOff");

  return {
    title: "Loan Payment Status Report",
    period: `As on ${formatDate(today)}${day === "ALL" ? "" : `, ${dayName(day)} customers only`}`,
    cards: [
      {
        label: "Loans",
        value: rows.length,
        format: "number",
        note: `${countState("Overdue")} overdue, ${countState("On time")} on time, ${countState("Fully paid") + countState("Closed")} finished`,
      },
      { label: "Paid so far", value: sum(rows, "paid"), format: "money" },
      { label: "Balance to receive", value: sum(rows, "balance"), format: "money" },
      {
        label: "Overdue now",
        value: sum(rows, "overdue"),
        format: "money",
        note: "Part of the balance",
      },
      {
        label: "Written off",
        value: writtenOff,
        format: "money",
        note: countText(countState("Closed"), "closed loan"),
      },
    ],
    chart: rows.length
      ? {
          title: "Paid, still to receive and written off",
          format: "money",
          items: [
            { label: "Paid", value: sum(rows, "paid") },
            { label: "Balance", value: sum(rows, "balance"), pending: true },
            ...(writtenOff > 0 ? [{ label: "Written off", value: writtenOff }] : []),
          ],
        }
      : null,
    sections: [
      {
        title: "All loans",
        sheet: "Loan status",
        columns: [
          col("loanNo", "Loan no"),
          col("card", "Card"),
          col("name", "Customer"),
          col("phone", "Phone"),
          col("day", "Day"),
          col("state", "Status"),
          col("weeksPaid", "Weeks paid"),
          col("endDate", "Last due", "date"),
          col("weekly", "Weekly", "money"),
          col("principal", "Loan amount", "money"),
          col("paid", "Paid", "money"),
          col("balance", "Balance", "money"),
          col("writtenOff", "Written off", "money"),
          col("overdue", "Overdue", "money"),
        ],
        rows,
        totals: {
          principal: sum(rows, "principal"),
          paid: sum(rows, "paid"),
          balance: sum(rows, "balance"),
          writtenOff,
          overdue: sum(rows, "overdue"),
        },
        emptyText: "No loans found.",
      },
    ],
    notes: ["Penalty and GPay charge are not included in these amounts."],
  };
};

// ==========================================
// 6. CUSTOMER STATEMENT
// ==========================================

// Show payments by date, with a running balance that follows the same order
const statementRows = (loan) => {
  let balance = toPaise(loan.repayable);

  return [...loan.payments]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((payment) => {
      balance -= toPaise(payment.amount);
      return {
        ...payment,
        week: payment.week === "-" ? "-" : `${payment.week} of ${loan.durationWeeks}`,
        balanceAfter: Math.max(balance, 0) / 100,
      };
    });
};

const customerStatement = async ({ customerId }, today) => {
  const customer = await getCustomerById(customerId);
  if (!customer) return null;

  // Latest loan first
  const loans = (await loadLoans("ALL", { customerId }))
    .filter((loan) => loan.isListed)
    .reverse();
  const latest = loans[0];

  const sections = loans.flatMap((loan) => {
    const paymentRows = statementRows(loan);
    const writtenOffText =
      loan.writtenOff > 0 ? `, ₹${loan.writtenOff} written off` : "";

    const list = [
      {
        title: `Loan ${loan.loanNo}: payments made (${loan.weeksPaid} of ${loan.durationWeeks} weeks paid${writtenOffText})`,
        sheet: `${loan.loanNo} paid`,
        columns: [
          col("date", "Paid on", "date"),
          col("week", "Week"),
          col("mode", "Mode"),
          col("collectedBy", "Collected by"),
          col("amount", "Amount paid", "money"),
          col("balanceAfter", "Balance after", "money"),
          col("penalty", "Penalty", "money"),
          col("gpayCharge", "GPay charge", "money"),
        ],
        rows: paymentRows,
        totals: {
          amount: sum(paymentRows, "amount"),
          penalty: sum(paymentRows, "penalty"),
          gpayCharge: sum(paymentRows, "gpayCharge"),
        },
        emptyText: "No payments made yet.",
      },
    ];

    if (loan.status === "ACTIVE" && loan.unpaidWeeks.length > 0) {
      const unpaidRows = loan.unpaidWeeks.map((week) => {
        const late = week.dueDate < today;
        return {
          week: `${week.weekNo} of ${loan.durationWeeks}`,
          dueDate: week.dueDate,
          state: late
            ? `${countText(diffDays(today, week.dueDate), "day")} overdue`
            : week.dueDate === today
              ? "Due today"
              : "Upcoming",
          amount: week.amount,
          penalty: late ? rateOn(today).penalty : 0,
        };
      });

      list.push({
        title: `Loan ${loan.loanNo}: weeks not paid yet`,
        sheet: `${loan.loanNo} not paid`,
        columns: [
          col("week", "Week"),
          col("dueDate", "Due date", "date"),
          col("state", "Status"),
          col("amount", "Amount", "money"),
          col("penalty", "Penalty", "money"),
        ],
        rows: unpaidRows,
        totals: {
          amount: sum(unpaidRows, "amount"),
          penalty: sum(unpaidRows, "penalty"),
        },
        emptyText: "",
      });
    }

    return list;
  });

  return {
    title: "Customer Statement",
    period: `As on ${formatDate(today)}`,
    details: [
      { label: "Customer", value: `${customer.name} (${customer.serialNo})` },
      {
        label: "Phone",
        value: [customer.phone, customer.alternatePhone].filter(Boolean).join(", "),
      },
      { label: "Collection day", value: dayName(customer.collectionDay) },
      { label: "Joined on", value: formatDate(toISTDate(customer.createdAt)) },
      { label: "Guarantor", value: guarantorText(customer.guarantees[0]) },
      { label: "Address", value: customer.address || "-" },
    ],
    cards: latest
      ? [
          {
            label: "Loan amount",
            value: latest.principal,
            format: "money",
            note: `${latest.loanNo}, given on ${formatDate(latest.givenOn)}`,
          },
          {
            label: "Paid so far",
            value: latest.paid,
            format: "money",
            note: `${latest.weeksPaid} of ${latest.durationWeeks} weeks`,
          },
          {
            label: "Balance",
            value: latest.balance,
            format: "money",
            note: `Last due date ${formatDate(latest.endDate)}`,
          },
          {
            label: "Overdue now",
            value: getOverdue(latest, today),
            format: "money",
            note: "Without penalty",
          },
          ...(latest.writtenOff > 0
            ? [{ label: "Written off", value: latest.writtenOff, format: "money" }]
            : []),
        ]
      : [],
    chart: latest
      ? {
          title: `Loan ${latest.loanNo}`,
          format: "money",
          items: [
            { label: "Paid", value: latest.paid },
            { label: "Balance", value: latest.balance, pending: true },
            ...(latest.writtenOff > 0
              ? [{ label: "Written off", value: latest.writtenOff }]
              : []),
          ],
        }
      : null,
    sections: sections.length
      ? sections
      : [
          {
            title: "Loans",
            sheet: "Loans",
            columns: [col("loanNo", "Loan no")],
            rows: [],
            totals: null,
            emptyText: "This customer has no loans yet.",
          },
        ],
    notes: latest
      ? [CHARGES_NOTE, ...oldPaymentNotes(loans.flatMap((loan) => loan.payments))]
      : [],
  };
};

// ==========================================
// ENTRY POINTS
// ==========================================

const BUILDERS = {
  collections: collectionsReport,
  pending: pendingReport,
  "new-customers": newCustomersReport,
  "loans-given": loansGivenReport,
  "loan-status": loanStatusReport,
  "customer-statement": customerStatement,
};

export const buildReport = async (query) => {
  const today = todayIST();
  const report = await BUILDERS[query.type](query, today);

  if (!report) return null;

  return {
    type: query.type,
    generatedOn: today,
    details: [],
    ...report,
  };
};

export const fetchCustomerOptions = async () => {
  return await getCustomerOptions();
};