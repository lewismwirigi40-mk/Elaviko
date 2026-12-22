import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long");

export const registerVendorSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: emailSchema,
  password: passwordSchema,
  businessName: z.string().trim().min(2, "Business name is required").max(120),
  businessType: z.enum(["salon", "hotel", "cosmetics", "retail"]),
  locationText: z.string().trim().min(2).max(200),
  billingPhone: z.string().trim().min(9).max(20),
  referralCode: z.string().trim().max(32).optional(),
});

export const loginVendorSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const registerCustomerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(9).max(20),
  email: emailSchema.optional(),
  password: passwordSchema,
});

export const loginCustomerSchema = z.object({
  phone: z.string().trim().min(9).max(20),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, "Invalid reset token"),
  password: passwordSchema,
});

export const setupPinSchema = z.object({
  pin: z.string().regex(/^\d{4,6}$/, "PIN must be 4 to 6 digits"),
  deviceId: z.string().min(4).max(128),
});

export const unlockPinSchema = z.object({
  pin: z.string().regex(/^\d{4,6}$/, "PIN must be 4 to 6 digits"),
  deviceId: z.string().min(4).max(128),
});

export const adminLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

export const adminTotpSchema = z.object({
  totpCode: z.string().regex(/^\d{6}$/, "Enter the 6-digit code from Google Authenticator"),
});

export type RegisterVendorInput = z.infer<typeof registerVendorSchema>;
export type LoginVendorInput = z.infer<typeof loginVendorSchema>;
export type RegisterCustomerInput = z.infer<typeof registerCustomerSchema>;
export type LoginCustomerInput = z.infer<typeof loginCustomerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type SetupPinInput = z.infer<typeof setupPinSchema>;
export type UnlockPinInput = z.infer<typeof unlockPinSchema>;
