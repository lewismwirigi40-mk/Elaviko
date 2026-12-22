import { z } from "zod";

export const aiAskSchema = z.object({
  question: z.string().trim().min(3).max(1000),
  locale: z.enum(["en", "sw"]).default("en"),
  surface: z.enum(["storefront", "vendor", "admin"]).default("vendor"),
  businessType: z.enum(["salon", "hotel", "cosmetics", "retail"]).optional(),
});

export const createAiQaSchema = z.object({
  question: z.string().trim().min(5).max(1000),
  answer: z.string().trim().min(5).max(5000),
  category: z.string().trim().max(80).default("general"),
  businessTypes: z
    .array(z.enum(["salon", "hotel", "cosmetics", "retail"]))
    .default([]),
  tiers: z
    .array(z.enum(["free", "basic", "premium", "lifetime"]))
    .default([]),
  locale: z.enum(["en", "sw"]).default("en"),
  isMoneyOrPolicy: z.boolean().default(false),
  isVerified: z.boolean().default(false),
  isApproved: z.boolean().default(false),
});

export const updateAiQaSchema = createAiQaSchema.partial();

export const answerQueuedAiSchema = z.object({
  queueId: z.string().uuid(),
  answer: z.string().trim().min(5).max(5000),
  category: z.string().trim().max(80).default("general"),
  businessTypes: z
    .array(z.enum(["salon", "hotel", "cosmetics", "retail"]))
    .default([]),
  tiers: z
    .array(z.enum(["free", "basic", "premium", "lifetime"]))
    .default([]),
  locale: z.enum(["en", "sw"]).default("en"),
  isMoneyOrPolicy: z.boolean().default(false),
  reuseForSimilar: z.boolean().default(true),
});

export const aiExportQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
  format: z.enum(["json", "csv"]).default("json"),
});

export type AiAskInput = z.infer<typeof aiAskSchema>;
export type CreateAiQaInput = z.infer<typeof createAiQaSchema>;
export type AnswerQueuedAiInput = z.infer<typeof answerQueuedAiSchema>;
