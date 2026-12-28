// Excel download: a Summary sheet, then one sheet for each table.
// Amounts and dates are real numbers and dates, so they can be sorted and added up.
import writeExcelFile from "write-excel-file/browser";
import { formatDate, getFileName, isNumeric } from "./reportFormat";

const TEAL = "#0D7C72";
const SOFT = "#E2F0EE";
const GREY = "#64748B";

const toCell = (value, format, style = {}) => {
  if (value === null || value === undefined || value === "") return null;
  if (format === "date") {
    return { value: new Date(`${value}T00:00:00Z`), type: Date, format: "dd mmm yyyy", align: "left", ...style };
  }
  if (format === "money" || format === "number") {
    return { value, type: Number, format: Number.isInteger(value) ? "#,##0" : "#,##0.00", ...style };
  }
  return { value: String(value), type: String, ...style };
};

const heading = (value) => ({ value, type: String, fontWeight: "bold", textColor: "#FFFFFF", backgroundColor: TEAL });

const summarySheet = (report) => {
  const bold = { fontWeight: "bold" };
  const data = [
    [{ value: "Vidhya Arun Finance", type: String, fontWeight: "bold", fontSize: 16, textColor: TEAL }],
    [{ value: report.title, type: String, fontWeight: "bold", fontSize: 13 }],
    [toCell(report.period, "text")],
    [toCell(`Generated on ${formatDate(report.generatedOn)}. All amounts are in rupees.`, "text", { textColor: GREY })],
    [],
    ...report.details.map((item) => [toCell(item.label, "text", bold), toCell(item.value, "text")]),
  ];
  if (report.details.length) data.push([]);

  if (report.cards.length) {
    data.push([heading("Totals"), { ...heading("Value"), align: "right" }, heading("Details")]);
    report.cards.forEach((card) =>
      data.push([toCell(card.label, "text"), toCell(card.value, card.format, bold), toCell(card.note, "text", { textColor: GREY })]),
    );
    data.push([]);
  }

  if (report.chart) {
    data.push([heading(report.chart.title), { ...heading("Value"), align: "right" }, heading("Details")]);
    report.chart.items.forEach((item) =>
      data.push([toCell(item.label, "text"), toCell(item.value, report.chart.format, bold), toCell(item.note, "text", { textColor: GREY })]),
    );
    data.push([]);
  }

  report.notes.forEach((note) => data.push([toCell(note, "text", { textColor: GREY })]));

  return {
    sheet: "Summary",
    data,
    columns: [{ width: 48 }, { width: 22 }, { width: 38 }],
    orientation: "landscape",
  };
};

const columnLetter = (index) => String.fromCharCode(65 + index); // tables have fewer than 26 columns

const tableSheet = (section) => {
  const { columns, rows, totals } = section;
  const data = [
    columns.map((column) => ({ ...heading(column.label), align: isNumeric(column) ? "right" : "left" })),
  ];

  if (rows.length === 0) {
    data.push([toCell(section.emptyText, "text", { textColor: GREY })]);
  } else {
    rows.forEach((row) => data.push(columns.map((column) => toCell(row[column.key], column.format))));

    if (totals) {
      const style = { fontWeight: "bold", backgroundColor: SOFT };
      data.push(
        columns.map((column, i) => {
          if (i === 0) return toCell("Total", "text", style);
          if (!(column.key in totals)) return { value: "", type: String, ...style };
          const letter = columnLetter(i);
          return {
            ...toCell(totals[column.key], column.format, style),
            formula: `SUM(${letter}2:${letter}${rows.length + 1})`,
          };
        }),
      );
    }
  }

  // wide enough for the longest value in each column
  const widths = columns.map((column) => {
    const longest = Math.max(
      column.label.length,
      ...rows.map((row) => (column.format === "text" ? String(row[column.key] ?? "").length : 11)),
    );
    return { width: Math.min(longest + 3, 48) };
  });

  return { sheet: section.sheet, data, columns: widths, stickyRowsCount: 1, orientation: "landscape" };
};

export const buildReportExcel = (report) =>
  writeExcelFile([summarySheet(report), ...report.sections.map(tableSheet)], {
    fontFamily: "Calibri",
    fontSize: 11,
  });

export const downloadReportExcel = (report) =>
  buildReportExcel(report).toFile(`${getFileName(report)}.xlsx`);
