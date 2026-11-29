import { getLoansForReports } from "../repositories/reportRepository.js";
import {
  addDays,
  diffDays,
  isCollectionDay,
  toISODate,
  todayISO,
  weekdayOf,
} from "../utils/dateUtils.js";

// Business rule: flat penalty for every late installment
// (the penalty actually charged on a payment is stored with that payment)
const PENALTY = 200;

// ---------- Turn raw database records into simple report-friendly loans ----------
const prepareLoan = (loan) => {
  const guarantor = loan.customer.guarantees?.[0];

  return {
    loanId: loan.id,
    loanNo: loan.loanNo,
    status: loan.status,
    collectionDay: loan.customer.collectionDay,
    customer: {
      serialNo: loan.customer.serialNo,
      name: loan.customer.name,
      phone: loan.customer.phone,
    },
    guarantor: guarantor
      ? { name: guarantor.name, relation: guarantor.relation, phone: guarantor.phone }
      : null,

    principalAmount: Number(loan.principalAmount),
    upfrontInterestAmount: Number(loan.upfrontInterestAmount),
    disbursedAmount: Number(loan.disbursedAmount),
    weeklyAmount: Number(loan.weeklyAmount),
    durationWeeks: loan.durationWeeks,

    startDate: toISODate(loan.startDate), // first installment
    disbursedOn: toISODate(loan.createdAt), // day the loan was given
    joinedOn: toISODate(loan.customer.createdAt), // day the customer joined

    // installmentNo -> payment
    payments: new Map(
      loan.payments.map((p) => [
        p.installmentNo,
        {
          paymentDate: toISODate(p.paymentDate),
          mode: p.paymentMode,
          installmentAmount: Number(p.installmentAmount),
          penaltyAmount: Number(p.penaltyAmount),
          gpayCharge: Number(p.gpayCharge),
          amountPaid: Number(p.amountPaid),
        },
      ]),
    ),
  };
};

const loadLoans = async (staffId) => {
  const loans = await getLoansForReports(staffId);
  return loans.map(prepareLoan);
};

const byDateThenCard = (a, b) =>
  a.dueDate < b.dueDate
    ? 1
    : a.dueDate > b.dueDate
      ? -1
      : a.customer.serialNo.localeCompare(b.customer.serialNo);

const sum = (rows, key) => rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);

// ---------- Shared: paid + pending installments for every Monday/Wednesday between two dates ----------
// Used by the Collections report and by the Not Paid report, so both always agree.
const collectRange = (loans, from, lastDate, today) => {
  const dates = [];
  const paid = [];
  const pending = [];

  for (let date = from; date <= lastDate; date = addDays(date, 1)) {
    if (!isCollectionDay(date)) continue;
    dates.push(date);

    const dayName = weekdayOf(date) === 1 ? "MONDAY" : "WEDNESDAY";

    loans
      .filter((loan) => loan.collectionDay === dayName)
      .forEach((loan) => {
        const offset = diffDays(date, loan.startDate);
        if (offset < 0 || offset % 7 !== 0) return;

        const installmentNo = offset / 7 + 1;
        if (installmentNo > loan.durationWeeks) return;

        const base = {
          loanId: loan.loanId,
          loanNo: loan.loanNo,
          day: dayName,
          dueDate: date,
          installmentNo,
          durationWeeks: loan.durationWeeks,
          customer: loan.customer,
          guarantor: loan.guarantor,
        };

        const payment = loan.payments.get(installmentNo);

        if (payment) {
          paid.push({ ...base, ...payment });
          return;
        }

        // an unpaid loan is only "pending" while it is still running
        if (loan.status !== "ACTIVE") return;

        let earlierMissed = 0;
        for (let n = 1; n < installmentNo; n++) {
          if (!loan.payments.has(n)) earlierMissed++;
        }

        pending.push({
          ...base,
          amountDue: loan.weeklyAmount,
          earlierMissed,
          penaltyApplies: date < today,
        });
      });
  }

  paid.sort(byDateThenCard);
  pending.sort(byDateThenCard);

  return { dates, paid, pending };
};

// ---------- COLLECTIONS: paid + pending installments for every Monday/Wednesday in the range ----------
export const getCollectionsReport = async (staffId, from, to) => {
  const loans = await loadLoans(staffId);

  const today = todayISO();
  const effectiveTo = to > today ? today : to; // future dates are not collectable yet

  const { dates, paid, pending } = collectRange(loans, from, effectiveTo, today);

  // loans given out in this period ("money out")
  const disbursements = loans
    .filter((loan) => loan.disbursedOn >= from && loan.disbursedOn <= effectiveTo)
    .map((loan) => ({
      loanNo: loan.loanNo,
      disbursedOn: loan.disbursedOn,
      disbursedAmount: loan.disbursedAmount,
      upfrontInterestAmount: loan.upfrontInterestAmount,
    }));

  return { from, to, effectiveTo, dates, paid, pending, disbursements };
};

// ---------- NOT PAID: installments that were due between From and To and are still unpaid ----------
// Only dates BEFORE today count as overdue (an installment due today is still "pending").
// Returns one row per unpaid installment, plus a per-date count of how many were due / paid,
// so the screen can show "5 of 8 paid" for each Monday / Wednesday.
export const getNotPaidReport = async (staffId, from, to) => {
  const loans = await loadLoans(staffId);

  const today = todayISO();
  const lastOverdueDate = addDays(today, -1);
  const effectiveTo = to > lastOverdueDate ? lastOverdueDate : to;

  const { dates, paid, pending } = collectRange(loans, from, effectiveTo, today);

  const rows = pending.map((row) => ({
    ...row,
    daysOverdue: diffDays(today, row.dueDate),
    penalty: PENALTY,
    payableWithPenalty: row.amountDue + PENALTY,
  }));

  const dateSummary = [...dates].reverse().map((date) => {
    const paidOnDate = paid.filter((r) => r.dueDate === date);
    const pendingOnDate = pending.filter((r) => r.dueDate === date);
    return {
      date,
      due: paidOnDate.length + pendingOnDate.length,
      paidCount: paidOnDate.length,
      paidAmount: sum(paidOnDate, "installmentAmount"),
      notPaidCount: pendingOnDate.length,
      notPaidAmount: sum(pendingOnDate, "amountDue"),
    };
  });

  return { asOf: today, from, to, effectiveTo, dates: dateSummary, rows };
};

// ---------- NEW CUSTOMERS who joined between From and To ----------
export const getNewCustomersReport = async (staffId, from, to) => {
  const loans = await loadLoans(staffId);

  // a customer who took several loans is listed once, with their first loan
  const firstLoan = new Map();
  loans.forEach((loan) => {
    const known = firstLoan.get(loan.customer.serialNo);
    if (!known || loan.startDate < known.startDate) {
      firstLoan.set(loan.customer.serialNo, loan);
    }
  });

  const rows = [...firstLoan.values()]
    .filter((loan) => loan.joinedOn >= from && loan.joinedOn <= to)
    .map((loan) => {
      const payments = [...loan.payments.values()];
      const receivedAmount = sum(payments, "installmentAmount");

      return {
        loanId: loan.loanId,
        loanNo: loan.loanNo,
        serialNo: loan.customer.serialNo,
        name: loan.customer.name,
        phone: loan.customer.phone,
        day: loan.collectionDay,
        joinedOn: loan.joinedOn,
        principalAmount: loan.principalAmount,
        upfrontInterestAmount: loan.upfrontInterestAmount,
        disbursedAmount: loan.disbursedAmount,
        startDate: loan.startDate,
        guarantor: loan.guarantor,

        // repayment so far (so the report can show received vs yet to receive)
        durationWeeks: loan.durationWeeks,
        installmentsPaid: payments.length,
        receivedAmount,
        balanceAmount: Math.max(loan.weeklyAmount * loan.durationWeeks - receivedAmount, 0),
      };
    })
    .sort((a, b) => (a.joinedOn < b.joinedOn ? 1 : a.joinedOn > b.joinedOn ? -1 : 0));

  return { from, to, rows };
};
