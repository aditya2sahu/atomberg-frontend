import { z } from "zod";
import { ORDER_PRIORITIES, ORDER_STATUSES } from "./types";


export const orderSchema = z.object({
  order_no: z
    .string()
    .trim()
    .min(1, "Order number is required")
    .max(50, "Order number is too long"),

  sku_code: z.string().min(1, "SKU is required"),

  machine_code: z.string().min(1, "Machine is required"),

  qty_planned: z
    .number({ error: "Quantity is required" })
    .int("Quantity must be a whole number")
    .positive("Quantity must be greater than 0"),

  due_date: z
    .string()
    .min(1, "Due date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the date picker"),

  priority: z.enum(ORDER_PRIORITIES),
  status: z.enum(ORDER_STATUSES),
});

export type OrderPayload = z.infer<typeof orderSchema>;
