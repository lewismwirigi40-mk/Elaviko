import { z } from "zod";

export const initiateStkSchema = z.object({
  phone: z.string().trim().regex(/^(\+?254|0)?[17]\d{8}$/, "Enter a valid Kenyan M-Pesa number"),
  amountKes: z.number().int().min(1),
  accountReference: z.string().trim().max(60),
  description: z.string().trim().max(160),
  orderId: z.string().uuid().nullable().optional(),
  purpose: z.enum(["order", "subscription", "debt", "deposit", "company_store"]),
});

export const stkCallbackItemSchema = z.object({
  Name: z.string(),
  Value: z.union([z.string(), z.number()]),
});

export const darajaStkCallbackSchema = z.object({
  Body: z.object({
    stkCallback: z.object({
      MerchantRequestID: z.string(),
      CheckoutRequestID: z.string(),
      ResultCode: z.number(),
      ResultDesc: z.string(),
      CallbackMetadata: z
        .object({
          Item: z.array(stkCallbackItemSchema),
        })
        .optional(),
    }),
  }),
});

export const manualPaymentProofSchema = z.object({
  orderId: z.string().uuid(),
  method: z.enum(["cash", "manual", "card"]),
  amountKes: z.number().int().min(1),
  reference: z.string().trim().min(2).max(100),
  note: z.string().trim().max(300).optional(),
});

export type InitiateStkInput = z.infer<typeof initiateStkSchema>;
export type DarajaStkCallback = z.infer<typeof darajaStkCallbackSchema>;
