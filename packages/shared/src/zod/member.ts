import { z } from "zod";

export const createMemberSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(9).max(20),
  email: z.string().email().optional(),
  discountPercentOverride: z.number().int().min(0).max(100).nullable().optional(),
  notes: z.string().trim().max(500).optional(),
});

export const updateMemberSchema = createMemberSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const memberLookupSchema = z.object({
  phone: z.string().trim().min(9).max(20),
});

export const loyaltyPunchSchema = z.object({
  memberId: z.string().uuid(),
  delta: z.number().int().min(-100).max(100),
  reason: z.string().trim().min(2).max(200),
});

export const memberListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export type CreateMemberInput = z.infer<typeof createMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
