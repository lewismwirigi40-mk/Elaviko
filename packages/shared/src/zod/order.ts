import { z } from "zod";

export const orderStateSchema = z.enum([
  "placed",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "paid",
  "closed",
  "cancelled",
]);

export const fulfillmentModeSchema = z.enum(["dine_in", "pickup", "delivery"]);

export const orderItemInputSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable().optional(),
  quantity: z.number().int().min(1).max(999),
  notes: z.string().trim().max(300).optional(),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1).max(100),
  fulfillmentMode: fulfillmentModeSchema.default("pickup"),
  tableNumber: z.number().int().min(1).max(999).nullable().optional(),
  deliveryLocationText: z.string().trim().max(300).optional(),
  customerName: z.string().trim().max(80).optional(),
  customerPhone: z.string().trim().max(20).optional(),
  memberId: z.string().uuid().nullable().optional(),
  paymentMethod: z.enum(["stk", "manual", "cash", "card"]).default("manual"),
  notes: z.string().trim().max(500).optional(),
});

export const transitionOrderStateSchema = z.object({
  to: orderStateSchema,
  reason: z.string().trim().max(300).optional(),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().min(2, "Cancel reason is required").max(300),
});

export const confirmManualPaymentSchema = z.object({
  paymentReference: z.string().trim().max(100),
  amountKes: z.number().int().min(1),
  note: z.string().trim().max(300).optional(),
});

export const orderListQuerySchema = z.object({
  state: orderStateSchema.optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  branchId: z.string().uuid().optional(),
  staffId: z.string().uuid().optional(),
  search: z.string().trim().max(100).optional(),
  includeClosed: z.coerce.boolean().default(false),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderStateInput = z.infer<typeof orderStateSchema>;
