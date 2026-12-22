import { z } from "zod";

export const businessTypeSchema = z.enum(["salon", "hotel", "cosmetics", "retail"]);
export const tierSlugSchema = z.enum(["free", "basic", "premium", "lifetime"]);
export const staffRoleSchema = z.enum(["owner", "manager", "cashier", "kitchen", "accountant"]);

export const dayHoursSchema = z.object({
  day: z.number().int().min(0).max(6),
  open: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  close: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  closed: z.boolean().default(false),
});

export const storeBrandingSchema = z.object({
  logoUrl: z.string().url().nullable().optional(),
  heroImageUrl: z.string().url().nullable().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#0A5C36"),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#D4AF37"),
  tagline: z.string().trim().max(160).optional(),
  about: z.string().trim().max(2000).optional(),
});

export const storeContactSchema = z.object({
  phone: z.string().trim().max(30).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  email: z.string().email().optional(),
  addressText: z.string().trim().max(300).optional(),
  mapUrl: z.string().url().optional(),
});

export const storeSocialsSchema = z.object({
  instagram: z.string().url().optional(),
  facebook: z.string().url().optional(),
  tiktok: z.string().url().optional(),
  x: z.string().url().optional(),
});

export const storeHoursSchema = z.object({
  timezone: z.string().default("Africa/Nairobi"),
  days: z.array(dayHoursSchema).length(7),
});

export const manualPaymentStepsSchema = z.object({
  enabled: z.boolean().default(true),
  instructions: z.string().trim().max(2000).default(""),
  paybillOrTill: z.string().trim().max(60).optional(),
  accountName: z.string().trim().max(80).optional(),
  accountNumber: z.string().trim().max(60).optional(),
});

export const darajaConfigSchema = z.object({
  enabled: z.boolean().default(false),
  environment: z.enum(["sandbox", "production"]).default("sandbox"),
  consumerKey: z.string().trim().min(1),
  consumerSecret: z.string().trim().min(1),
  shortcode: z.string().trim().min(4),
  passkey: z.string().trim().min(1),
  callbackUrl: z.string().url(),
});

export const storeSettingsPatchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  locationText: z.string().trim().max(200).optional(),
  billingPhone: z.string().trim().max(20).optional(),
  membershipEnabled: z.boolean().optional(),
  membershipDiscountPercent: z.number().int().min(0).max(100).optional(),
  deliveryEnabled: z.boolean().optional(),
  deliveryFeeKes: z.number().int().min(0).optional(),
  prepTimeMinutes: z.number().int().min(0).max(600).optional(),
});

export type StoreBrandingInput = z.infer<typeof storeBrandingSchema>;
export type StoreContactInput = z.infer<typeof storeContactSchema>;
export type StoreSocialsInput = z.infer<typeof storeSocialsSchema>;
export type StoreHoursInput = z.infer<typeof storeHoursSchema>;
export type ManualPaymentStepsInput = z.infer<typeof manualPaymentStepsSchema>;
export type DarajaConfigInput = z.infer<typeof darajaConfigSchema>;
export type StoreSettingsPatchInput = z.infer<typeof storeSettingsPatchSchema>;