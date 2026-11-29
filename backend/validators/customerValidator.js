import { z } from "zod";

export const customerSchema = z.object({
  serialNo: z.string().min(1, "Serial number is required"),
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(10, "Invalid phone number"),
  alternatePhone: z.string().optional(),
  aadharNumber: z
    .string()
    .regex(/^\d{12}$/, "Aadhaar number must contain exactly 12 digits"),
  address: z.string().optional(),
  collectionDay: z.enum(["MONDAY", "WEDNESDAY"]),
  guarantees: z
    .array(
      z.object({
        id: z.number().optional(),
        name: z.string().min(1, "Guarantor name is required"),
        phone: z
          .string()
          .min(10, "Guarantor phone must have at least 10 digits"),
        address: z.string().optional(),
        relation: z.string().optional(),
      }),
    )
    .optional(),
});
