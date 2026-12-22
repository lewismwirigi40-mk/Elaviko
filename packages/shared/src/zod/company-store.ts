import { z } from "zod";

export const companyStoreCheckoutSchema = z.object({
  productId: z.string().uuid(),
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z.string().trim().min(9).max(20),
  customerEmail: z.string().email(),
  paymentMethod: z.enum(["stk", "manual"]).default("manual"),
});

export const signedDownloadVerifySchema = z.object({
  token: z.string().min(20),
});

export type CompanyStoreCheckoutInput = z.infer<typeof companyStoreCheckoutSchema>;
