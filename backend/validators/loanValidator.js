import { z } from "zod";

export const loanSchema = z.object({
  customerId: z.number().int().positive("Invalid customer ID"),
  principalAmount: z.number().positive("Principal must be greater than zero"),
  upfrontInterestAmount: z
    .number()
    .min(0, "Upfront interest cannot be negative"),
  durationWeeks: z
    .number()
    .int()
    .positive("Duration must be a positive number of weeks"),
  startDate: z.string().min(1, "Start date is required"),
});
