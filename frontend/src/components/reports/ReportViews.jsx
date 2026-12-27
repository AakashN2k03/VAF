// Every piece of the Reports screens in one file:
// small building blocks (phone link, cards, table, date block)
// and the three report views: CollectionsView, NotPaidView, NewCustomersView.
import { ArrowDownLeft, ArrowUpRight, ChevronDown, Phone } from "lucide-react";
import { useState } from "react";

import {
  formatCurrency,
  formatDate,
  formatDayDate,
  formatWeekday,
} from "./ReportData.jsx";

// table cell padding used by every list
const td = "px-5 py-3.5";

/* ========================= PHONE LINK ========================= */

// Tap-to-call phone number
function PhoneLink({ phone }) {
  if (!phone) return <span className="text-slate-400">-</span>;

  return (
    <a
      href={`tel:${phone.replace(/\s/g, "")}`}
      className="inline-flex items-center gap-1.5 text-[#08796F] font-medium hover:underline whitespace-nowrap"
    >
      <Phone size={14} />
      {phone}
    </a>
  );
}

/* ========================= SUMMARY CARDS (Collections) ========================= */

function ReportSummaryCards({ summary }) {
  const cards = [
    { label: "Due", value: summary.due, note: "installments" },
    {
      label: "Paid",
      value: summary.paidCount,
      note: formatCurrency(summary.installmentTotal),
      tone: "text-emerald-600",
    },
    {
      label: "Pending",
      value: summary.pendingCount,
      note: formatCurrency(summary.pendingAmount),
      tone: "text-amber-600",
    },
    {
      label: "Paid with penalty",
      value: summary.penaltyCount,
      note: `${formatCurrency(summary.penaltyTotal)} penalty`,
      tone: "text-red-600",
    },
    {
      label: "Paid via GPay",
      value: summary.gpayCount,
      note: `${formatCurrency(summary.gpayExtraTotal)} extra charge`,
    },
  ];

  return (
    <div className="flex flex-wrap gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex-1 min-w-[150px] bg-white border border-slate-200 rounded-2xl p-4"
        >
          <p className="text-xs text-slate-500">{card.label}</p>
          <p
            className={`text-xl font-semibold mt-1.5 ${card.tone || "text-slate-800"}`}
          >
            {card.value}
          </p>
          <p className="text-xs text-slate-400 mt-1">{card.note}</p>
        </div>
      ))}
    </div>
  );
}

/* ========================= MONEY IN / OUT (Collections) ========================= */

// Overview: money coming in vs going out for the selected period
function MoneyStrip({ money }) {
  return (
    <div className="flex flex-wrap gap-3">
      <div className="flex-1 min-w-[280px] bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <ArrowDownLeft size={16} className="text-emerald-600" /> Money in
          (total collected)
        </div>
        <p className="text-2xl font-semibold text-emerald-600 mt-2">
          {formatCurrency(money.in.total)}
        </p>
        <p className="text-xs text-slate-400 mt-1.5">
          Installments {formatCurrency(money.in.installments)} · Penalties{" "}
          {formatCurrency(money.in.penalties)} · GPay charges{" "}
          {formatCurrency(money.in.gpayCharges)}
        </p>
      </div>

      {money.out && (
        <div className="flex-1 min-w-[280px] bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <ArrowUpRight size={16} className="text-red-500" /> Money out
          </div>
          <p className="text-2xl font-semibold text-red-500 mt-2">
            {formatCurrency(money.out.disbursed)}
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            {money.out.loansCount} new loan
            {money.out.loansCount === 1 ? "" : "s"} disbursed · Upfront amount
            retained {formatCurrency(money.out.upfrontRetained)}
          </p>
        </div>
      )}
    </div>
  );
}

/* ========================= TABLE ========================= */
// One table style for every report list (the cell padding is "px-5 py-3.5").
//   columns: ["Card", "Customer", { label: "Due", right: true }, ...]
//   foot:    optional <tr> with the totals (shown under the rows)

function ReferencePerson({ guarantor }) {
  return (
    <>
      {guarantor?.name || "-"}
      {guarantor?.relation && (
        <span className="text-xs text-slate-400"> ({guarantor.relation})</span>
      )}
    </>
  );
}

function ReportTable({ columns, minWidth = 800, children, foot }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left" style={{ minWidth }}>
        <thead className="text-xs text-slate-500 border-b border-slate-100 bg-slate-50">
          <tr>
            {columns.map((col) => {
              const label = typeof col === "string" ? col : col.label;
              const right = typeof col === "object" && col.right;
              return (
                <th
                  key={label}
                  className={`px-5 py-3.5 font-medium whitespace-nowrap ${right ? "text-right" : ""}`}
                >
                  {label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">{children}</tbody>
        {foot && (
          <tfoot className="bg-slate-50 text-sm font-semibold text-slate-700 border-t border-slate-200">
            {foot}
          </tfoot>
        )}
      </table>
    </div>
  );
}

/* ========================= DATE BLOCK ========================= */

const CHIP_TONES = {
  slate: "bg-slate-100 text-slate-600",
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-600",
};

// One collapsible card per date ("Monday - 24 Nov 2026") with small count chips in its header.
//   chips: [{ text: "3 pending", tone: "amber" }, ...]
function DateBlock({ date, chips = [], defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const weekday = formatWeekday(date);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="w-full flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-4 text-left hover:bg-slate-50"
      >
        <span
          className={`px-3 py-1 rounded-lg text-xs font-semibold ${
            weekday === "Monday"
              ? "bg-[#0D7C72] text-white"
              : "bg-[#102A35] text-white"
          }`}
        >
          {weekday}
        </span>
        <span className="font-semibold text-slate-800">{formatDate(date)}</span>

        <span className="flex flex-wrap gap-1.5 sm:ml-auto">
          {chips.map((chip) => (
            <span
              key={chip.text}
              className={`px-2.5 py-1 rounded-full text-xs whitespace-nowrap ${CHIP_TONES[chip.tone || "slate"]}`}
            >
              {chip.text}
            </span>
          ))}
        </span>

        <ChevronDown
          size={18}
          className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && <div className="border-t border-slate-100">{children}</div>}
    </div>
  );
}

/* ========================= COLLECTIONS VIEW ========================= */

const PENDING_COLUMNS = [
  "Card",
  "Customer",
  "Customer phone",
  "Reference person",
  "Reference phone",
  "Week",
  { label: "Due", right: true },
];
const PAID_COLUMNS = [
  "Card",
  "Customer",
  "Week",
  "Paid on",
  "Mode",
  { label: "Installment", right: true },
  "Extra",
  { label: "Total paid", right: true },
];

// small heading above each list inside a date
const ListTitle = ({ tone, children }) => (
  <div
    className={`px-5 py-2.5 text-sm font-semibold border-b border-slate-100 ${tone}`}
  >
    {children}
  </div>
);

function PendingList({ rows, amount, query }) {
  return (
    <>
      <ListTitle tone="bg-amber-50/60 text-amber-700">
        Not paid ({rows.length})
      </ListTitle>
      <ReportTable
        columns={PENDING_COLUMNS}
        minWidth={820}
        foot={
          rows.length > 0 && (
            <tr>
              <td className={td} colSpan={6}>
                Total not paid
              </td>
              <td className={`${td} text-right text-amber-600`}>
                {formatCurrency(amount)}
              </td>
            </tr>
          )
        }
      >
        {rows.map((row) => (
          <tr
            key={`${row.loanId}-${row.installmentNo}`}
            className="hover:bg-slate-50"
          >
            <td className={`${td} text-slate-500`}>{row.customer.serialNo}</td>
            <td className={`${td} font-semibold text-slate-800`}>
              {row.customer.name}
            </td>
            <td className={td}>
              <PhoneLink phone={row.customer.phone} />
            </td>
            <td className={`${td} text-slate-600`}>
              <ReferencePerson guarantor={row.guarantor} />
            </td>
            <td className={td}>
              <PhoneLink phone={row.guarantor?.phone} />
            </td>
            <td className={`${td} text-slate-600 whitespace-nowrap`}>
              {row.installmentNo} of 10
              {row.earlierMissed > 0 && (
                <span className="ml-2 text-xs text-red-500">
                  +{row.earlierMissed} earlier missed
                </span>
              )}
            </td>
            <td className={`${td} text-right font-semibold text-amber-600`}>
              {formatCurrency(row.amountDue)}
            </td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td colSpan={7} className="text-center py-6 text-emerald-600">
              {query ? "No matching unpaid customers." : "Everyone paid."}
            </td>
          </tr>
        )}
      </ReportTable>
    </>
  );
}

function PaidList({ rows, totals, query }) {
  return (
    <>
      <ListTitle tone="bg-emerald-50/60 text-emerald-700">
        Paid ({rows.length})
      </ListTitle>
      <ReportTable
        columns={PAID_COLUMNS}
        minWidth={820}
        foot={
          rows.length > 0 && (
            <tr>
              <td className={td} colSpan={5}>
                Total paid
              </td>
              <td className={`${td} text-right`}>
                {formatCurrency(totals.installments)}
              </td>
              <td className={`${td} text-xs text-slate-500 font-medium`}>
                {totals.penalty > 0 && (
                  <>Penalty {formatCurrency(totals.penalty)} </>
                )}
                {totals.gpay > 0 && <>GPay {formatCurrency(totals.gpay)}</>}
              </td>
              <td className={`${td} text-right text-emerald-600`}>
                {formatCurrency(totals.collected)}
              </td>
            </tr>
          )
        }
      >
        {rows.map((row) => (
          <tr
            key={`${row.loanId}-${row.installmentNo}`}
            className="hover:bg-slate-50"
          >
            <td className={`${td} text-slate-500`}>{row.customer.serialNo}</td>
            <td className={`${td} font-semibold text-slate-800`}>
              {row.customer.name}
            </td>
            <td className={`${td} text-slate-600 whitespace-nowrap`}>
              {row.installmentNo} of 10
            </td>
            <td className={`${td} text-slate-600 whitespace-nowrap`}>
              {formatDate(row.paymentDate, false)}
            </td>
            <td className={td}>
              <span
                className={`px-2.5 py-1 rounded-full text-xs ${row.mode === "GPAY" ? "bg-sky-50 text-sky-700" : "bg-slate-100 text-slate-600"}`}
              >
                {row.mode === "GPAY" ? "GPay" : "Cash"}
              </span>
            </td>
            <td className={`${td} text-right`}>
              {formatCurrency(row.installmentAmount)}
            </td>
            <td className={td}>
              <div className="flex flex-wrap gap-1.5">
                {row.penaltyAmount > 0 && (
                  <span className="px-2.5 py-1 rounded-full text-xs bg-red-50 text-red-600 whitespace-nowrap">
                    Penalty {formatCurrency(row.penaltyAmount)}
                  </span>
                )}
                {row.gpayCharge > 0 && (
                  <span className="px-2.5 py-1 rounded-full text-xs bg-sky-50 text-sky-700 whitespace-nowrap">
                    GPay +{formatCurrency(row.gpayCharge)}
                  </span>
                )}
                {row.penaltyAmount === 0 && row.gpayCharge === 0 && (
                  <span className="text-slate-300">-</span>
                )}
              </div>
            </td>
            <td className={`${td} text-right font-semibold text-emerald-600`}>
              {formatCurrency(row.amountPaid)}
            </td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td colSpan={8} className="text-center py-6 text-slate-400">
              {query ? "No matching payments." : "Nobody has paid yet."}
            </td>
          </tr>
        )}
      </ReportTable>
    </>
  );
}

export function CollectionsView({
  totalPaid,
  totalPending,
  summary,
  breakdown,
  money,
  query,
}) {
  return (
    <div className="space-y-5">
      <ReportSummaryCards summary={summary} />

      <MoneyStrip money={money} />

      {query && (
        <p className="text-xs text-slate-400">
          Search is on ({summary.due} of {totalPaid + totalPending} records
          match), so the numbers are only for the matching records.
        </p>
      )}

      {/* One block per Monday / Wednesday: who has not paid and who has paid */}
      {breakdown.map((day, index) => (
        <DateBlock
          key={`${day.date}-${query ? "search" : "all"}`}
          date={day.date}
          defaultOpen={Boolean(query) || breakdown.length <= 4 || index === 0}
          chips={[
            { text: `Due ${day.due}`, tone: "slate" },
            { text: `Paid ${day.paidCount}`, tone: "emerald" },
            { text: `Not paid ${day.pendingCount}`, tone: "amber" },
            {
              text: `Collected ${formatCurrency(day.collected)}`,
              tone: "slate",
            },
          ]}
        >
          <PendingList
            rows={day.pendingRows}
            amount={day.pendingAmount}
            query={query}
          />
          <PaidList
            rows={day.paidRows}
            totals={{
              installments: day.installmentTotal,
              penalty: day.penaltyTotal,
              gpay: day.gpayExtra,
              collected: day.collected,
            }}
            query={query}
          />
        </DateBlock>
      ))}

      {breakdown.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl text-center py-10 text-slate-400">
          {query
            ? "No matching records."
            : "No Monday or Wednesday collections in this period."}
        </div>
      )}
    </div>
  );
}

/* ========================= NOT PAID VIEW ========================= */

const NOT_PAID_COLUMNS = [
  "Card",
  "Customer",
  "Customer phone",
  "Reference person",
  "Reference phone",
  "Week",
  "Days overdue",
  { label: "Due", right: true },
  { label: "With penalty", right: true },
];

export function NotPaidView({ asOf, summary, groups, total, query }) {
  const cards = [
    { label: "Customers with dues", value: summary.customers },
    { label: "Not paid installments", value: summary.notPaidCount },
    {
      label: "Overdue amount",
      value: formatCurrency(summary.overdueAmount),
      tone: "text-amber-600",
    },
    {
      label: "Payable incl. penalty",
      value: formatCurrency(summary.payableWithPenalty),
      tone: "text-red-600",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-2xl p-4"
          >
            <p className="text-xs text-slate-500">{card.label}</p>
            <p
              className={`text-xl font-semibold mt-1.5 ${card.tone || "text-slate-800"}`}
            >
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-400">
        {query
          ? `Search is on (${summary.notPaidCount} of ${total} unpaid installments match). `
          : ""}
        Only installments due before today are overdue. A penalty of ₹200 is
        added for each late installment.
      </p>

      {/* One block per Monday / Wednesday: who has not paid */}
      {groups.map((group, index) => (
        <DateBlock
          key={`${group.date}-${query ? "search" : "all"}`}
          date={group.date}
          defaultOpen={Boolean(query) || groups.length <= 4 || index === 0}
          chips={[
            { text: `Not paid ${group.notPaidCount}`, tone: "amber" },
            ...(group.due !== null
              ? [
                  {
                    text: `Paid ${group.paidCount} of ${group.due}`,
                    tone: "emerald",
                  },
                ]
              : []),
            {
              text: `Due ${formatCurrency(group.notPaidAmount)}`,
              tone: "slate",
            },
          ]}
        >
          <ReportTable
            columns={NOT_PAID_COLUMNS}
            minWidth={980}
            foot={
              <tr>
                <td className={td} colSpan={7}>
                  Total not paid
                </td>
                <td className={`${td} text-right text-amber-600`}>
                  {formatCurrency(group.notPaidAmount)}
                </td>
                <td className={`${td} text-right text-red-600`}>
                  {formatCurrency(group.payable)}
                </td>
              </tr>
            }
          >
            {group.rows.map((row) => (
              <tr
                key={`${row.loanId}-${row.installmentNo}`}
                className="hover:bg-slate-50"
              >
                <td className={`${td} text-slate-500`}>
                  {row.customer.serialNo}
                </td>
                <td className={`${td} font-semibold text-slate-800`}>
                  {row.customer.name}
                </td>
                <td className={td}>
                  <PhoneLink phone={row.customer.phone} />
                </td>
                <td className={`${td} text-slate-600`}>
                  <ReferencePerson guarantor={row.guarantor} />
                </td>
                <td className={td}>
                  <PhoneLink phone={row.guarantor?.phone} />
                </td>
                <td className={`${td} text-slate-600 whitespace-nowrap`}>
                  {row.installmentNo} of {row.durationWeeks || 10}
                  {row.earlierMissed > 0 && (
                    <span className="ml-2 text-xs text-red-500">
                      +{row.earlierMissed} earlier missed
                    </span>
                  )}
                </td>
                <td className={td}>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs whitespace-nowrap ${row.daysOverdue > 30 ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}`}
                  >
                    {row.daysOverdue} days
                  </span>
                </td>
                <td className={`${td} text-right font-medium text-amber-600`}>
                  {formatCurrency(row.amountDue)}
                </td>
                <td className={`${td} text-right font-semibold text-red-600`}>
                  {formatCurrency(row.payableWithPenalty)}
                </td>
              </tr>
            ))}
          </ReportTable>
        </DateBlock>
      ))}

      {groups.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl text-center py-10 text-emerald-600">
          {query
            ? "No matching customers."
            : "No overdue installments for these dates."}
          <p className="text-xs text-slate-400 mt-1">
            Installments due today or later are not overdue yet. As on {asOf}.
          </p>
        </div>
      )}
    </div>
  );
}

/* ========================= NEW CUSTOMERS VIEW ========================= */

const NEW_CUSTOMER_COLUMNS = [
  "Card",
  "Customer",
  "Phone",
  "Day",
  "Reference person",
  "Reference phone",
  "Loan no.",
  "First installment",
  "Paid so far",
  { label: "Loan", right: true },
  { label: "Given", right: true },
];

export function NewCustomersView({ groups, total, summary, query }) {
  const cards = [
    { label: "New customers", value: summary.customers },
    {
      label: "Monday / Wednesday",
      value: `${summary.monday} / ${summary.wednesday}`,
    },
    { label: "Loan amount", value: formatCurrency(summary.principal) },
    {
      label: "Cash given",
      value: formatCurrency(summary.disbursed),
      note: "after upfront amount",
    },
    { label: "Upfront retained", value: formatCurrency(summary.upfront) },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-2xl p-4"
          >
            <p className="text-xs text-slate-500">{card.label}</p>
            <p className="text-xl font-semibold mt-1.5 text-slate-800">
              {card.value}
            </p>
            {card.note && (
              <p className="text-xs text-slate-400 mt-1">{card.note}</p>
            )}
          </div>
        ))}
      </div>

      {query && (
        <p className="text-xs text-slate-400">
          Search is on ({summary.customers} of {total} customers match), so the
          numbers are only for the matching customers.
        </p>
      )}

      {/* One block per joining date */}
      {groups.map((group, index) => (
        <DateBlock
          key={`${group.date}-${query ? "search" : "all"}`}
          date={group.date}
          defaultOpen={Boolean(query) || groups.length <= 4 || index === 0}
          chips={[
            {
              text: `${group.customers} new customer${group.customers === 1 ? "" : "s"}`,
              tone: "emerald",
            },
            { text: `Loan ${formatCurrency(group.principal)}`, tone: "slate" },
            { text: `Given ${formatCurrency(group.disbursed)}`, tone: "slate" },
          ]}
        >
          <ReportTable
            columns={NEW_CUSTOMER_COLUMNS}
            minWidth={1050}
            foot={
              <tr>
                <td className={td} colSpan={9}>
                  Total
                </td>
                <td className={`${td} text-right`}>
                  {formatCurrency(group.principal)}
                </td>
                <td className={`${td} text-right text-emerald-600`}>
                  {formatCurrency(group.disbursed)}
                </td>
              </tr>
            }
          >
            {group.rows.map((row) => (
              <tr key={row.loanId} className="hover:bg-slate-50">
                <td className={`${td} text-slate-500`}>{row.serialNo}</td>
                <td className={`${td} font-semibold text-slate-800`}>
                  {row.name}
                </td>
                <td className={td}>
                  <PhoneLink phone={row.phone} />
                </td>
                <td className={`${td} text-slate-600`}>
                  {row.day === "MONDAY" ? "Mon" : "Wed"}
                </td>
                <td className={`${td} text-slate-600`}>
                  <ReferencePerson guarantor={row.guarantor} />
                </td>
                <td className={td}>
                  <PhoneLink phone={row.guarantor?.phone} />
                </td>
                <td className={`${td} text-slate-500`}>{row.loanNo}</td>
                <td className={`${td} text-slate-600 whitespace-nowrap`}>
                  {formatDayDate(row.startDate)}
                </td>
                <td className={`${td} text-slate-600 whitespace-nowrap`}>
                  {row.installmentsPaid} of {row.durationWeeks}
                </td>
                <td className={`${td} text-right`}>
                  {formatCurrency(row.principalAmount)}
                </td>
                <td
                  className={`${td} text-right font-semibold text-emerald-600`}
                >
                  {formatCurrency(row.disbursedAmount)}
                </td>
              </tr>
            ))}
          </ReportTable>
        </DateBlock>
      ))}

      {groups.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl text-center py-10 text-slate-400">
          {query
            ? "No matching customers."
            : "No new customers in this period."}
        </div>
      )}
    </div>
  );
}
