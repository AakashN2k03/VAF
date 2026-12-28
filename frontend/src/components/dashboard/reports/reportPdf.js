// PDF download (A4 landscape): totals, one chart, then the tables.
// The standard PDF fonts have no rupee sign, so amounts are written with "Rs.".
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate, formatValue, getFileName, isNumeric } from "./reportFormat";

const TEAL = [13, 124, 114];
const BAR_TEAL = [0, 140, 126];
const BAR_AMBER = [217, 119, 6];
const DARK = [16, 42, 53];
const GREY = [100, 116, 139];
const LINE = [226, 232, 240];
const SOFT = [241, 245, 249];
const MARGIN = 32;

const pdfText = (text) => String(text ?? "").replace(/₹\s?/g, "Rs. ");

export const buildReportPdf = (report) => {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN * 2;

  const write = (text, x, y, { size = 9, bold = false, color = DARK, align = "left" } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(pdfText(text), x, y, { align });
  };

  // ---------- Header ----------
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, pageWidth, 58, "F");
  write("Vidhya Arun Finance", MARGIN, 35, { size: 17, bold: true, color: [255, 255, 255] });
  write(report.title, pageWidth - MARGIN, 35, { size: 14, bold: true, color: [255, 255, 255], align: "right" });

  let y = 80;
  write(report.period, MARGIN, y, { size: 11, bold: true });
  write(`Generated on ${formatDate(report.generatedOn)}. All amounts are in rupees.`, pageWidth - MARGIN, y, { color: GREY, align: "right" });
  y += 14;

  // ---------- Customer details ----------
  if (report.details.length) {
    const rows = [];
    for (let i = 0; i < report.details.length; i += 2) {
      const pair = report.details.slice(i, i + 2);
      rows.push(pair.flatMap((item) => [item.label, pdfText(item.value)]));
    }
    autoTable(doc, {
      startY: y,
      body: rows,
      theme: "grid",
      margin: { left: MARGIN, right: MARGIN },
      styles: { fontSize: 9, cellPadding: 5, textColor: DARK, lineColor: LINE, lineWidth: 0.5 },
      columnStyles: {
        0: { fillColor: SOFT, fontStyle: "bold", cellWidth: 95 },
        2: { fillColor: SOFT, fontStyle: "bold", cellWidth: 95 },
      },
    });
    y = doc.lastAutoTable.finalY + 12;
  }

  // ---------- Big totals ----------
  if (report.cards.length) {
    const gap = 10;
    const width = (contentWidth - gap * (report.cards.length - 1)) / report.cards.length;
    report.cards.forEach((card, i) => {
      const x = MARGIN + i * (width + gap);
      doc.setDrawColor(...LINE);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(x, y, width, 58, 5, 5, "FD");
      write(card.label, x + 12, y + 17, { color: GREY });
      write(formatValue(card.value, card.format), x + 12, y + 36, { size: 15, bold: true });
      if (card.note) write(card.note, x + 12, y + 50, { size: 8, color: GREY });
    });
    y += 58 + 22;
  }

  // ---------- Chart: one bar per item ----------
  if (report.chart) {
    const { title, items, format } = report.chart;
    const largest = Math.max(...items.map((item) => item.value), 1);
    const labelWidth = 100;
    const barWidth = contentWidth - labelWidth - 210;

    write(title, MARGIN, y, { size: 10.5, bold: true });
    y += 10;
    items.forEach((item) => {
      const length = (item.value / largest) * barWidth;
      write(item.label, MARGIN, y + 10);
      if (length > 0) {
        doc.setFillColor(...(item.pending ? BAR_AMBER : BAR_TEAL));
        doc.rect(MARGIN + labelWidth, y, Math.max(length, 1.5), 13, "F");
      }
      const text = `${formatValue(item.value, format)}${item.note ? `  (${item.note})` : ""}`;
      write(text, MARGIN + labelWidth + length + 8, y + 10, { bold: true });
      y += 19;
    });
    y += 6;
  }

  // ---------- Tables ----------
  report.sections.forEach((section) => {
    y += 16;
    if (y > pageHeight - 120) {
      doc.addPage();
      y = 44;
    }
    write(section.title, MARGIN, y, { size: 11.5, bold: true, color: TEAL });

    const { columns, rows, totals } = section;
    const hasTotals = totals && rows.length > 0;
    const cell = (row, column) => pdfText(formatValue(row[column.key], column.format, ""));

    autoTable(doc, {
      startY: y + 8,
      head: [columns.map((column) => column.label)],
      body: rows.length
        ? rows.map((row) => columns.map((column) => cell(row, column)))
        : [
            [
              {
                content: section.emptyText,
                colSpan: columns.length,
                styles: { halign: "center", textColor: GREY },
              },
            ],
          ],
      foot: hasTotals
        ? [
            columns.map((column, i) => {
              if (i === 0) return "Total";
              return column.key in totals ? cell(totals, column) : "";
            }),
          ]
        : undefined,
      showFoot: "lastPage",
      theme: "striped",
      margin: { top: 36, left: MARGIN, right: MARGIN, bottom: 40 },
      rowPageBreak: "avoid",
      styles: { fontSize: 8, cellPadding: { top: 4, bottom: 4, left: 4, right: 4 }, textColor: DARK, valign: "middle" },
      headStyles: { fillColor: TEAL, textColor: 255, fontStyle: "bold" },
      footStyles: { fillColor: [226, 240, 238], textColor: DARK, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      didParseCell: ({ cell: target, column, section: part }) => {
        const info = columns[column.index];
        if (rows.length === 0 && part === "body") return;
        if (isNumeric(info)) target.styles.halign = "right";
        // keep dates, phone numbers and loan numbers on one line
        if (part === "body" && (info.format === "date" || ["phone", "loanNo", "card"].includes(info.key))) {
          target.styles.overflow = "visible";
          target.styles.minCellWidth = doc.getTextWidth(target.text.join("")) * (8 / doc.getFontSize()) + 9;
        }
      },
    });
    y = doc.lastAutoTable.finalY + 8;
  });

  // ---------- Notes ----------
  report.notes.forEach((note) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    const lines = doc.splitTextToSize(pdfText(note), contentWidth);
    if (y + 12 + lines.length * 10 > pageHeight - 40) {
      doc.addPage();
      y = 32;
    }
    y += 12;
    write(lines.join("\n"), MARGIN, y, { size: 8, color: GREY });
    y += (lines.length - 1) * 10;
  });

  // ---------- Footer on every page ----------
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setDrawColor(...LINE);
    doc.line(MARGIN, pageHeight - 28, pageWidth - MARGIN, pageHeight - 28);
    write(`Vidhya Arun Finance - ${report.title}`, MARGIN, pageHeight - 15, { size: 8, color: GREY });
    write(`Page ${page} of ${pages}`, pageWidth - MARGIN, pageHeight - 15, { size: 8, color: GREY, align: "right" });
  }

  return doc;
};

export const downloadReportPdf = (report) =>
  buildReportPdf(report).save(`${getFileName(report)}.pdf`);
