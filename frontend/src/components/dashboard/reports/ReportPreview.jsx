import { useState } from "react";
import { formatValue, isNumeric } from "./reportFormat";

const PREVIEW_ROWS = 8;

function ReportChart({ chart }) {
  const largest = Math.max(...chart.items.map((item) => item.value), 1);

  return (
    <div className="border border-slate-200 rounded-xl p-5">
      <h4 className="text-sm font-semibold mb-4">{chart.title}</h4>

      <div className="space-y-3">
        {chart.items.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-1 sm:grid-cols-[130px_1fr_230px] items-center gap-x-4 gap-y-1"
          >
            <span className="text-sm text-slate-600">{item.label}</span>

            <div className="h-3.5">
              <div
                className="h-full rounded-r"
                style={{
                  width: `${(item.value / largest) * 100}%`,
                  backgroundColor: item.pending ? "#D97706" : "#008C7E",
                }}
              />
            </div>

            <span className="text-sm font-semibold">
              {formatValue(item.value, chart.format)}
              {item.note && (
                <span className="font-normal text-slate-500"> ({item.note})</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportTable({ section }) {
  const [showAll, setShowAll] = useState(false);
  const { title, columns, rows, totals, emptyText } = section;
  const visibleRows = showAll ? rows : rows.slice(0, PREVIEW_ROWS);

  const cellClass = (column) =>
    `px-4 py-3 whitespace-nowrap ${isNumeric(column) ? "text-right" : "text-left"}`;

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100">
        <h4 className="text-sm font-semibold">{title}</h4>
        <span className="text-xs text-slate-500 shrink-0">
          {rows.length} {rows.length === 1 ? "row" : "rows"}
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-8">{emptyText}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs">
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className={`${cellClass(column)} font-medium`}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {visibleRows.map((row, index) => (
                <tr key={index} className="border-t border-slate-100">
                  {columns.map((column) => (
                    <td key={column.key} className={cellClass(column)}>
                      {formatValue(row[column.key], column.format)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>

            {totals && (
              <tfoot className="bg-[#EAF8F5] font-semibold">
                <tr>
                  {columns.map((column, index) => (
                    <td key={column.key} className={cellClass(column)}>
                      {index === 0 && "Total"}
                      {index > 0 &&
                        column.key in totals &&
                        formatValue(totals[column.key], column.format)}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}

      {rows.length > PREVIEW_ROWS && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="w-full py-3 text-sm font-medium text-[#0D7C72] border-t border-slate-100 hover:bg-slate-50"
        >
          {showAll ? "Show less" : `Show all ${rows.length} rows`}
        </button>
      )}
    </div>
  );
}

function ReportPreview({ report }) {
  return (
    <div className="space-y-5">
      <div>
        <h4 className="font-semibold">{report.title}</h4>
        <p className="text-sm text-slate-500 mt-1">{report.period}</p>
      </div>

      {/* Customer details */}
      {report.details.length > 0 && (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 bg-slate-50 rounded-xl p-5 text-sm">
          {report.details.map((item) => (
            <div key={item.label} className="flex justify-between gap-4">
              <dt className="text-slate-500">{item.label}</dt>
              <dd className="font-medium text-right">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Totals */}
      {report.cards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {report.cards.map((card) => (
            <div key={card.label} className="border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">{card.label}</p>
              <p className="text-xl font-semibold mt-1">
                {formatValue(card.value, card.format)}
              </p>
              {card.note && (
                <p className="text-xs text-slate-500 mt-1">{card.note}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {report.chart && <ReportChart chart={report.chart} />}

      {report.sections.map((section) => (
        <ReportTable key={section.title} section={section} />
      ))}

      {report.notes.map((note) => (
        <p key={note} className="text-xs text-slate-500">
          {note}
        </p>
      ))}
    </div>
  );
}

export default ReportPreview;
