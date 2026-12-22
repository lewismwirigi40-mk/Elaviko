import { z } from "zod";

export const storefrontCatalogQuerySchema = z.object({
  categorySlug: z.string().trim().max(80).optional(),
  search: z.string().trim().max(100).optional(),
  kind: z.enum(["product", "service", "bundle", "gift_card"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
});

export const guestCheckoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid().nullable().optional(),
        quantity: z.number().int().min(1).max(999),
      }),
    )
    .min(1)
    .max(100),
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z.string().trim().min(9).max(20),
  fulfillmentMode: z.enum(["dine_in", "pickup", "delivery"]).default("pickup"),
  deliveryLocationText: z.string().trim().max(300).optional(),
  tableNumber: z.number().int().min(1).max(999).nullable().optional(),
  paymentMethod: z.enum(["stk", "manual"]).default("manual"),
  notes: z.string().trim().max(500).optional(),
  referralOrMemberPhone: z.string().trim().max(20).optional(),
});

export const orderTrackQuerySchema = z.object({
  phone: z.string().trim().min(9).max(20).optional(),
});

export const directoryQuerySchema = z.object({
  businessType: z.enum(["salon", "hotel", "cosmetics", "retail"]).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(60).default(24),
});

export type GuestCheckoutInput = z.infer<typeof guestCheckoutSchema>;
