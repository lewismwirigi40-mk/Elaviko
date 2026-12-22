import { z } from "zod";

export const productKindSchema = z.enum(["product", "service", "bundle", "gift_card"]);

export const variantInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(80),
  sku: z.string().trim().max(60).optional(),
  priceKes: z.number().int().min(0),
  costKes: z.number().int().min(0).optional(),
  stockQty: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5),
  expiryDate: z.string().datetime().nullable().optional(),
  isActive: z.boolean().default(true),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).max(80).optional(),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const createProductSchema = z.object({
  categoryId: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).max(160).optional(),
  kind: productKindSchema.default("product"),
  description: z.string().trim().max(5000).optional(),
  priceKes: z.number().int().min(0),
  compareAtPriceKes: z.number().int().min(0).nullable().optional(),
  costKes: z.number().int().min(0).nullable().optional(),
  stockQty: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5),
  durationMinutes: z.number().int().min(0).max(1440).nullable().optional(),
  prepTimeMinutes: z.number().int().min(0).max(600).nullable().optional(),
  soldOut: z.boolean().default(false),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  imageUrls: z.array(z.string().url()).max(10).default([]),
  variants: z.array(variantInputSchema).max(50).default([]),
  comboItemIds: z.array(z.string().uuid()).max(20).default([]),
});

export const updateProductSchema = createProductSchema.partial();

export const stockAdjustSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable().optional(),
  delta: z.number().int(),
  reason: z.string().trim().min(2).max(200),
  unitCostKes: z.number().int().min(0).optional(),
  supplierId: z.string().uuid().nullable().optional(),
  branchId: z.string().uuid().nullable().optional(),
});

export const bulkPriceSchema = z.object({
  productIds: z.array(z.string().uuid()).min(1).max(200),
  mode: z.enum(["set", "increase_percent", "decrease_percent"]),
  value: z.number().min(0),
});

export const imageLinkSchema = z.object({
  url: z.string().url(),
  alt: z.string().trim().max(160).optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type VariantInput = z.infer<typeof variantInputSchema>;
export type StockAdjustInput = z.infer<typeof stockAdjustSchema>;