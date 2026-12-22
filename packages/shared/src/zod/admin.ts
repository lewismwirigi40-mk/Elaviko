import { z } from "zod";

export const adminVendorActionSchema = z.object({
  storeId: z.string().uuid(),
  action: z.enum(["lock", "unlock", "override_tier", "soft_delete", "restore", "pause_storefront"]),
  tierSlug: z.enum(["free", "basic", "premium", "lifetime"]).optional(),
  reason: z.string().trim().min(2).max(500),
  expiresAt: z.string().datetime().nullable().optional(),
});

export const adminImpersonateSchema = z.object({
  storeId: z.string().uuid(),
  vendorUserId: z.string().uuid(),
  reason: z.string().trim().min(5).max(500),
  ttlMinutes: z.number().int().min(1).max(60).default(15),
});

export const adminTierSchema = z.object({
  slug: z.enum(["free", "basic", "premium", "lifetime"]),
  name: z.string().trim().min(2).max(60),
  priceMonthlyKes: z.number().int().min(0),
  priceAnnualKes: z.number().int().min(0),
  priceLifetimeKes: z.number().int().min(0).nullable(),
  annualFreeMonths: z.number().int().min(0).max(6).default(2),
  limits: z.record(z.unknown()),
  perTypeLimits: z.record(z.unknown()).default({}),
  features: z.record(z.boolean()).default({}),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const adminAddonSchema = z.object({
  key: z.string().trim().regex(/^[a-z0-9_]+$/).max(60),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional(),
  priceMonthlyKes: z.number().int().min(0),
  isActive: z.boolean().default(true),
});

export const adminFeatureFlagSchema = z.object({
  key: z.string().trim().regex(/^[a-z0-9_]+$/).max(80),
  description: z.string().trim().max(300).optional(),
  enabledForAll: z.boolean().default(false),
  enabledStoreIds: z.array(z.string().uuid()).default([]),
  enabledTiers: z
    .array(z.enum(["free", "basic", "premium", "lifetime"]))
    .default([]),
});

export const adminSurveySchema = z.object({
  version: z.number().int().min(1),
  title: z.string().trim().min(2).max(160),
  questions: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        prompt: z.string().trim().min(2).max(300),
        type: z.enum(["single_choice", "multi_choice", "text"]),
        options: z
          .array(
            z.object({
              value: z.string().trim().min(1).max(80),
              label: z.string().trim().min(1).max(160),
              businessType: z
                .enum(["salon", "hotel", "cosmetics", "retail"])
                .optional(),
            }),
          )
          .default([]),
        required: z.boolean().default(true),
      }),
    )
    .min(1)
    .max(30),
  isActive: z.boolean().default(true),
});

export const adminBlogSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).max(160),
  title: z.string().trim().min(2).max(200),
  excerpt: z.string().trim().max(400).optional(),
  contentMarkdown: z.string().min(10),
  coverImageUrl: z.string().url().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).default([]),
  isPublished: z.boolean().default(false),
  isPlaceholder: z.boolean().default(false),
  seoTitle: z.string().trim().max(180).optional(),
  seoDescription: z.string().trim().max(300).optional(),
});

export const adminHomepageSchema = z.object({
  heroEyebrow: z.string().trim().max(80).optional(),
  heroHeadline: z.string().trim().min(2).max(160),
  heroSubheadline: z.string().trim().max(400),
  primaryCtaLabel: z.string().trim().max(60).default("Start free"),
  primaryCtaUrl: z.string().trim().max(200).default("/register"),
  secondaryCtaLabel: z.string().trim().max(60).optional(),
  secondaryCtaUrl: z.string().trim().max(200).optional(),
  trustBadges: z.array(z.string().trim().max(80)).max(10).default([]),
  counters: z
    .array(
      z.object({
        label: z.string().trim().max(60),
        value: z.string().trim().max(40),
      }),
    )
    .max(6)
    .default([]),
});

export const adminAdsSchema = z.object({
  adsenseClientId: z.string().trim().max(120).optional(),
  adsenseSlotId: z.string().trim().max(120).optional(),
  customSnippet: z.string().max(5000).optional(),
  isEnabled: z.boolean().default(false),
});

export const adminDigitalProductSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).max(160),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(4000),
  priceKes: z.number().int().min(1),
  fileName: z.string().trim().min(1).max(200),
  storagePath: z.string().trim().min(1).max(500),
  linkTtlHours: z.number().int().min(1).max(720).default(48),
  maxDownloads: z.number().int().min(1).max(100).default(5),
  isActive: z.boolean().default(true),
});

export const adminBroadcastSchema = z.object({
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(2).max(4000),
  ctaLabel: z.string().trim().max(60).optional(),
  ctaUrl: z.string().trim().max(300).optional(),
  audienceTier: z.enum(["free", "basic", "premium", "lifetime"]).optional(),
  audienceBusinessType: z
    .enum(["salon", "hotel", "cosmetics", "retail"])
    .optional(),
  sendEmail: z.boolean().default(false),
  sendInApp: z.boolean().default(true),
});

export const adminSecuritySchema = z.object({
  totpRequired: z.boolean().default(true),
  sessionIdleMinutes: z.number().int().min(5).max(720).default(60),
  maxLoginAttempts: z.number().int().min(3).max(20).default(5),
  lockoutMinutes: z.number().int().min(1).max(120).default(15),
  ipAllowlist: z.array(z.string().trim()).default([]),
});

export type AdminVendorActionInput = z.infer<typeof adminVendorActionSchema>;
export type AdminImpersonateInput = z.infer<typeof adminImpersonateSchema>;
