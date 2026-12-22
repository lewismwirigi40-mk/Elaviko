import { z } from "zod";

export const applyReferralSchema = z.object({
  referredStoreId: z.string().uuid(),
  referralCode: z.string().trim().min(4).max(32),
});

export const reviewReferralFlagSchema = z.object({
  flagId: z.string().uuid(),
  decision: z.enum(["approve", "reject", "dismiss"]),
  reason: z.string().trim().min(2).max(500),
});

export const referralRewardRuleSchema = z.object({
  milestone: z.number().int().min(1).max(500),
  freeDays: z.number().int().min(1).max(730),
  isPremiumDoubled: z.boolean().default(true),
});

export const updateReferralSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  firstPaidMonthDiscountPercent: z.number().int().min(0).max(100).default(50),
  flagSignalThreshold: z.number().int().min(2).max(6).default(2),
  rules: z.array(referralRewardRuleSchema).min(1).max(20),
});

export type ApplyReferralInput = z.infer<typeof applyReferralSchema>;
export type UpdateReferralSettingsInput = z.infer<typeof updateReferralSettingsSchema>;
