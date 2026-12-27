// PDF export for the Reports page (A4 landscape, branded header, headings, tables, page numbers).
// The standard PDF fonts cannot draw the rupee sign, so amounts are written as "Rs.".
import {
  formatDate,
  formatDayDate,
  formatRange,
  todayISO,
} from "./ReportData.jsx";

const TEAL = [13, 124, 114];
const DARK = [16, 42, 53];
const GREY = [100, 116, 139];

const inr = (n) =>
  `Rs. ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Number(n) || 0)}`;
const dash = (v) => (v === undefined || v === null || v === "" ? "-" : v);
const modeLabel = (m) => (m === "GPAY" ? "GPay" : "Cash");
const dayLabel = (d) => (d === "MONDAY" ? "Monday" : "Wednesday");

// ---------- generic builder ----------
// config = { title, period, filterText, summary: [[label, value], ...],
//            sections: [{ heading, note, head, body, foot, rightCols, emptyText }], fileName }
const buildPdf = async (config) => {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const M = 36;

  // Header band
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, pageW, 62, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Vidhya Arun Finance", M, 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Loan collection reports", M, 47);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(config.title, pageW - M, 38, { align: "right" });

  // Period / filter lines
  let y = 86;
  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(config.period, M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GREY);
  y += 15;
  doc.text(`Generated on ${formatDate(todayISO())}`, M, y);
  if (config.filterText) {
    y += 13;
    doc.text(
      `Filtered by: "${config.filterText}" (only matching records are included)`,
      M,
      y,
    );
  }
  y += 14;

  // Summary block: label/value pairs laid out in 4 columns
  if (config.summary?.length) {
    const rows = [];
    for (let i = 0; i < config.summary.length; i += 2) {
      const a = config.summary[i];
      const b = config.summary[i + 1] || ["", ""];
      rows.push([a[0], a[1], b[0], b[1]]);
    }
    autoTable(doc, {
      startY: y,
      body: rows,
      theme: "grid",
      margin: { left: M, right: M },
      styles: {
        fontSize: 9,
        cellPadding: 5,
        lineColor: [226, 232, 240],
        lineWidth: 0.5,
        textColor: DARK,
      },
      columnStyles: {
        0: { fillColor: [241, 245, 249], fontStyle: "bold", cellWidth: 150 },
        1: { halign: "right" },
        2: { fillColor: [241, 245, 249], fontStyle: "bold", cellWidth: 150 },
        3: { halign: "right" },
      },
    });
    y = doc.lastAutoTable.finalY;
  }

  // Sections
  config.sections.forEach((section) => {
    y += 26;
    if (y > pageH - 110) {
      doc.addPage();
      y = 50;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...TEAL);
    doc.text(section.heading, M, y);
    if (section.note) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...GREY);
      doc.text(section.note, M, y + 12);
    }

    const columnStyles = {};
    (section.rightCols || []).forEach(
      (i) => (columnStyles[i] = { halign: "right" }),
    );

    autoTable(doc, {
      startY: y + (section.note ? 20 : 8),
      head: [section.head],
      body: section.body.length
        ? section.body
        : [
            [
              {
                content: section.emptyText || "No records.",
                colSpan: section.head.length,
                styles: { halign: "center", textColor: GREY },
              },
            ],
          ],
      foot: section.body.length && section.foot ? [section.foot] : undefined,
      showFoot: "lastPage",
      theme: "striped",
      margin: { top: 40, left: M, right: M, bottom: 40 },
      styles: { fontSize: 8.5, cellPadding: 4.5, textColor: DARK },
      headStyles: { fillColor: TEAL, textColor: 255, fontStyle: "bold" },
      footStyles: {
        fillColor: [226, 240, 238],
        textColor: DARK,
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles,
      // keep header / total cells aligned with their number columns
      didParseCell: (hook) => {
        if (
          hook.section !== "body" &&
          (section.rightCols || []).includes(hook.column.index)
        ) {
          hook.cell.styles.halign = "right";
        }
      },
    });
    y = doc.lastAutoTable.finalY;
  });

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(M, pageH - 28, pageW - M, pageH - 28);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GREY);
    doc.text("Vidhya Arun Finance - confidential", M, pageH - 14);
    doc.text(`Page ${i} of ${pages}`, pageW - M, pageH - 14, {
      align: "right",
    });
  }

  doc.save(config.fileName);
};

// ---------- shared pieces ----------
const reference = (g) =>
  g ? `${g.name}${g.relation ? ` (${g.relation})` : ""}` : "-";
// the PDF font cannot draw the rupee sign, so notes written for the screen are converted
const plain = (text) => String(text || "").replace(/₹\s?/g, "Rs. ");

// "Received so far / Yet to receive" table at the end of every report
const consolidatedSection = (consolidated) => ({
  heading: `Consolidated summary${consolidated.percent !== null && consolidated.percent !== undefined ? ` - ${consolidated.percent}% ${consolidated.percentLabel}` : ""}`,
  head: ["Item", "Count", "Amount", "Note"],
  body: consolidated.items.map((item) => [
    item.label,
    `${item.count} ${item.unit}`,
    inr(item.amount),
    plain(item.note),
  ]),
  rightCols: [1, 2],
});

// ---------- COLLECTIONS ----------
export const downloadCollectionsPdf = ({
  from,
  to,
  summary,
  breakdown,
  money,
  consolidated,
  query,
}) => {
  const summaryRows = [
    ["Installments due", summary.due],
    ["Paid", `${summary.paidCount} (${inr(summary.installmentTotal)})`],
    ["Pending", `${summary.pendingCount} (${inr(summary.pendingAmount)})`],
    ["Total collected", inr(summary.collectedTotal)],
    [
      "Paid with penalty",
      `${summary.penaltyCount} (${inr(summary.penaltyTotal)})`,
    ],
    [
      "Paid via GPay",
      `${summary.gpayCount} (extra ${inr(summary.gpayExtraTotal)})`,
    ],
  ];
  if (money) {
    summaryRows.push(["Money in", inr(money.in.total)]);
    if (money.out)
      summaryRows.push([
        "Money out (loans given)",
        `${inr(money.out.disbursed)} (${money.out.loansCount} loans)`,
      ]);
  }

  const sections = [];

  if (breakdown.length > 1) {
    sections.push({
      heading: "Collection day-wise summary",
      head: [
        "Date",
        "Due",
        "Paid",
        "Pending",
        "Collected",
        "Penalty",
        "GPay extra",
      ],
      body: breakdown.map((r) => [
        formatDayDate(r.date),
        r.due,
        r.paidCount,
        r.pendingCount,
        inr(r.collected),
        inr(r.penaltyTotal),
        inr(r.gpayExtra),
      ]),
      rightCols: [1, 2, 3, 4, 5, 6],
    });
  }

  // each Monday / Wednesday: who has not paid, then who has paid
  breakdown.forEach((day) => {
    sections.push({
      heading: `${formatDayDate(day.date)} - Not paid (${day.pendingCount})`,
      note: "Call the customer first; use the reference person's number if the customer is not reachable.",
      head: [
        "Card",
        "Customer",
        "Customer phone",
        "Reference person",
        "Reference phone",
        "Week",
        "Due",
      ],
      body: day.pendingRows.map((r) => [
        r.customer.serialNo,
        r.customer.name,
        r.customer.phone,
        reference(r.guarantor),
        dash(r.guarantor?.phone),
        `${r.installmentNo} of 10${r.earlierMissed ? ` (+${r.earlierMissed} earlier missed)` : ""}`,
        inr(r.amountDue),
      ]),
      foot: ["", "", "", "", "", "Total", inr(day.pendingAmount)],
      rightCols: [6],
      emptyText: "Everyone paid.",
    });

    sections.push({
      heading: `${formatDayDate(day.date)} - Paid (${day.paidCount})`,
      head: [
        "Card",
        "Customer",
        "Week",
        "Paid on",
        "Mode",
        "Installment",
        "Penalty",
        "GPay charge",
        "Total paid",
      ],
      body: day.paidRows.map((r) => [
        r.customer.serialNo,
        r.customer.name,
        `${r.installmentNo} of 10`,
        formatDate(r.paymentDate, false),
        modeLabel(r.mode),
        inr(r.installmentAmount),
        r.penaltyAmount ? inr(r.penaltyAmount) : "-",
        r.gpayCharge ? inr(r.gpayCharge) : "-",
        inr(r.amountPaid),
      ]),
      foot: [
        "",
        "",
        "",
        "",
        "Total",
        inr(day.installmentTotal),
        inr(day.penaltyTotal),
        inr(day.gpayExtra),
        inr(day.collected),
      ],
      rightCols: [5, 6, 7, 8],
      emptyText: "Nobody has paid yet.",
    });
  });

  if (breakdown.length === 0) {
    sections.push({
      heading: "Collections",
      head: ["Date"],
      body: [],
      emptyText: "No Monday or Wednesday collections in this period.",
    });
  }

  sections.push(consolidatedSection(consolidated));

  return buildPdf({
    title: "Collections Report",
    period: `Period: ${formatRange(from, to)}`,
    filterText: query,
    summary: summaryRows,
    sections,
    fileName: `collections-report_${from}_to_${to}${query ? "_filtered" : ""}.pdf`,
  });
};

// ---------- NOT PAID ----------
export const downloadNotPaidPdf = ({
  asOf,
  from,
  to,
  summary,
  groups,
  consolidated,
  query,
}) => {
  const sections = groups.map((g) => ({
    heading: `${formatDayDate(g.date)} - Not paid (${g.notPaidCount})`,
    note: `${g.due !== null ? `${g.paidCount} of ${g.due} installments were paid on this day. ` : ""}Penalty is Rs. 200 per late installment.`,
    head: [
      "Card",
      "Customer",
      "Customer phone",
      "Reference person",
      "Reference phone",
      "Week",
      "Days overdue",
      "Due",
      "With penalty",
    ],
    body: g.rows.map((r) => [
      r.customer.serialNo,
      r.customer.name,
      r.customer.phone,
      reference(r.guarantor),
      dash(r.guarantor?.phone),
      `${r.installmentNo} of ${r.durationWeeks || 10}${r.earlierMissed ? ` (+${r.earlierMissed} earlier missed)` : ""}`,
      `${r.daysOverdue} days`,
      inr(r.amountDue),
      inr(r.payableWithPenalty),
    ]),
    foot: [
      "",
      "",
      "",
      "",
      "",
      "",
      "Total",
      inr(g.notPaidAmount),
      inr(g.payable),
    ],
    rightCols: [7, 8],
  }));

  if (groups.length === 0) {
    sections.push({
      heading: "Not paid",
      head: ["Date"],
      body: [],
      emptyText: "No overdue installments for these dates.",
    });
  }

  sections.push(consolidatedSection(consolidated));

  return buildPdf({
    title: "Not Paid / Overdue Report",
    period: `Period: ${formatRange(from, to)}  (as on ${formatDate(asOf)})`,
    filterText: query,
    summary: [
      ["Customers with dues", summary.customers],
      ["Not paid installments", summary.notPaidCount],
      ["Overdue amount", inr(summary.overdueAmount)],
      ["Payable incl. penalty", inr(summary.payableWithPenalty)],
    ],
    sections,
    fileName: `not-paid-report_${from}_to_${to}${query ? "_filtered" : ""}.pdf`,
  });
};

// ---------- NEW CUSTOMERS ----------
export const downloadNewCustomersPdf = ({
  from,
  to,
  summary,
  groups,
  consolidated,
  query,
}) => {
  const sections = groups.map((g) => ({
    heading: `Joined ${formatDayDate(g.date)} - ${g.customers} new customer${g.customers === 1 ? "" : "s"}`,
    head: [
      "Card",
      "Customer",
      "Phone",
      "Day",
      "Reference person",
      "Reference phone",
      "Loan no.",
      "First installment",
      "Paid so far",
      "Loan",
      "Given",
    ],
    body: g.rows.map((r) => [
      r.serialNo,
      r.name,
      r.phone,
      dayLabel(r.day),
      reference(r.guarantor),
      dash(r.guarantor?.phone),
      r.loanNo,
      formatDayDate(r.startDate),
      `${r.installmentsPaid} of ${r.durationWeeks}`,
      inr(r.principalAmount),
      inr(r.disbursedAmount),
    ]),
    foot: [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "Total",
      inr(g.principal),
      inr(g.disbursed),
    ],
    rightCols: [9, 10],
  }));

  if (groups.length === 0) {
    sections.push({
      heading: "New customers",
      head: ["Date"],
      body: [],
      emptyText: "No new customers in this period.",
    });
  }

  sections.push(consolidatedSection(consolidated));

  return buildPdf({
    title: "New Customers Report",
    period: `Period: ${formatRange(from, to)}`,
    filterText: query,
    summary: [
      ["New customers", summary.customers],
      ["Monday / Wednesday", `${summary.monday} / ${summary.wednesday}`],
      ["Loan amount (principal)", inr(summary.principal)],
      ["Cash given to customers", inr(summary.disbursed)],
      ["Upfront amount retained", inr(summary.upfront)],
    ],
    sections,
    fileName: `new-customers-report_${from}_to_${to}${query ? "_filtered" : ""}.pdf`,
  });
};
