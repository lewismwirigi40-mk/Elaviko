import { z } from "zod";

export const manualScopeSchema = z.object({
  businessTypes: z
    .array(z.enum(["salon", "hotel", "cosmetics", "retail"]))
    .default([]),
  tiers: z
    .array(z.enum(["free", "basic", "premium", "lifetime"]))
    .default([]),
  locale: z.enum(["en", "sw"]).default("en"),
});

export const createManualSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).max(120),
  title: z.string().trim().min(2).max(160),
  chapterKey: z.string().trim().min(2).max(80),
  version: z.string().trim().min(1).max(20).default("1.0.0"),
  summary: z.string().trim().max(500).optional(),
  contentMarkdown: z.string().min(1),
  scope: manualScopeSchema,
  extraLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        url: z.string().url(),
      }),
    )
    .max(20)
    .default([]),
  isPublished: z.boolean().default(false),
});

export const updateManualSchema = createManualSchema.partial();

export const publishManualSchema = z.object({
  manualId: z.string().uuid(),
  notifyVendors: z.boolean().default(true),
});

export const manualListQuerySchema = z.object({
  businessType: z.enum(["salon", "hotel", "cosmetics", "retail"]).optional(),
  tier: z.enum(["free", "basic", "premium", "lifetime"]).optional(),
  locale: z.enum(["en", "sw"]).default("en"),
  publishedOnly: z.coerce.boolean().default(true),
});

export type CreateManualInput = z.infer<typeof createManualSchema>;
export type UpdateManualInput = z.infer<typeof updateManualSchema>;
