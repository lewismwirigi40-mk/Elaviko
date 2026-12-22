import { z } from "zod";

export const bookingStatusSchema = z.enum([
  "pending",
  "confirmed",
  "arrived",
  "in_progress",
  "completed",
  "no_show",
  "cancelled",
]);

export const createBookingSchema = z.object({
  serviceProductId: z.string().uuid(),
  providerStaffId: z.string().uuid().nullable().optional(),
  startsAt: z.string().datetime(),
  durationMinutes: z.number().int().min(10).max(720),
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z.string().trim().min(9).max(20),
  memberId: z.string().uuid().nullable().optional(),
  depositKes: z.number().int().min(0).default(0),
  notes: z.string().trim().max(500).optional(),
});

export const updateBookingStatusSchema = z.object({
  status: bookingStatusSchema,
  reason: z.string().trim().max(300).optional(),
});

export const tableQrQuerySchema = z.object({
  table: z.coerce.number().int().min(1).max(999),
});

export const createTableSchema = z.object({
  label: z.string().trim().min(1).max(40),
  seats: z.number().int().min(1).max(50).default(4),
  zoneId: z.string().uuid().nullable().optional(),
});

export const createZoneSchema = z.object({
  name: z.string().trim().min(1).max(60),
  deliveryFeeKes: z.number().int().min(0).default(0),
});

export const queueTicketSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z.string().trim().min(9).max(20),
  serviceProductId: z.string().uuid().nullable().optional(),
  providerStaffId: z.string().uuid().nullable().optional(),
});

export const kitchenStageSchema = z.enum(["queued", "cooking", "ready", "served"]);

export const updateKitchenStageSchema = z.object({
  orderId: z.string().uuid(),
  stage: kitchenStageSchema,
});

export const dailyCloseSchema = z.object({
  businessDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  countedCashKes: z.number().int().min(0),
  notes: z.string().trim().max(500).optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type CreateTableInput = z.infer<typeof createTableSchema>;
