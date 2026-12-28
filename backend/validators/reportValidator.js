import { z } from "zod";
import { isValidISODate } from "../utils/dateUtils.js";

export const REPORT_TYPES = [
  "collections",
  "pending",
  "new-customers",
  "loans-given",
  "loan-status",
  "customer-statement",
];

const NEEDS_DATES = ["collections", "new-customers", "loans-given"];

const isoDate = z.string().refine(isValidISODate, "Enter a valid date");

// GET /api/reports?type=...&from=YYYY-MM-DD&to=YYYY-MM-DD&day=...&customerId=...
export const reportQuerySchema = z
  .object({
    type: z.enum(REPORT_TYPES, { error: "Unknown report" }),
    from: isoDate.optional(),
    to: isoDate.optional(),
    day: z.enum(["ALL", "MONDAY", "WEDNESDAY"]).default("ALL"),
    customerId: z.coerce.number().int().positive().optional(),
  })
  .superRefine((query, ctx) => {
    const fail = (path, message) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (NEEDS_DATES.includes(query.type) && (!query.from || !query.to)) {
      fail("from", "Select both From Date and To Date");
    }

    if (query.from && query.to && query.from > query.to) {
      fail("to", "From Date cannot be later than To Date");
    }

    if (query.type === "customer-statement" && !query.customerId) {
      fail("customerId", "Select a customer");
    }
  });
