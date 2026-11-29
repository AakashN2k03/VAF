import { z } from "zod";

export const collectionPaymentSchema = z.object({
  amountPaid: z.coerce
    .number()
    .positive("Payment amount must be greater than zero"),

  paymentMode: z.enum(["CASH", "GPAY"], {
    error: "Payment mode must be CASH or GPAY",
  }),

  paymentDate: z.iso.date({
    error: "Enter a valid payment date",
  }),
});
