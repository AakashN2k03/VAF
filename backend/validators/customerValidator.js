import { z } from "zod";

export const customerSchema = z.object({
  serialNo: z.string().min(1, "Serial number is required"),
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(10, "Invalid phone number"),
  alternatePhone: z.string().optional(),
  address: z.string().optional(),
  collectionDay: z.enum(["MONDAY", "WEDNESDAY"]),
});
