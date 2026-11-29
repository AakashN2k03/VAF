import { z } from "zod";
import { diffDays, isValidISODate } from "../utils/dateUtils.js";

const isoDate = z
  .string()
  .refine(isValidISODate, "Date must be a real date in YYYY-MM-DD format");

// ?from=YYYY-MM-DD&to=YYYY-MM-DD  (collections + new customers)
export const dateRangeSchema = z
  .object({
    from: isoDate,
    to: isoDate,
  })
  .refine((range) => range.from <= range.to, {
    message: "From date cannot be after To date",
    path: ["to"],
  })
  .refine((range) => diffDays(range.to, range.from) <= 400, {
    message: "Date range cannot be longer than 400 days",
    path: ["to"],
  });
