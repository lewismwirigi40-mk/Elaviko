import { z } from "zod";

export const createDebtSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  customerPhone: z.string().trim().min(9).max(20),
  memberId: z.string().uuid().nullable().optional(),
  amountKes: z.number().int().min(1),
  dueDate: z.string().datetime().nullable().optional(),
  note: z.string().trim().max(500).optional(),
});

export const clearDebtSchema = z.object({
  amountKes: z.number().int().min(1),
  method: z.enum(["cash", "stk", "manual", "waiver"]),
  reference: z.string().trim().max(100).optional(),
  reason: z.string().trim().max(300).optional(),
});

export const debtListQuerySchema = z.object({
  status: z.enum(["open", "partial", "cleared", "all"]).default("open"),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export type CreateDebtInput = z.infer<typeof createDebtSchema>;
export type ClearDebtInput = z.infer<typeof clearDebtSchema>;
