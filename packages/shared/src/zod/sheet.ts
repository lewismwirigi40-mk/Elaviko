import { z } from "zod";

export const sheetColumnTypeSchema = z.enum([
  "text",
  "number",
  "currency",
  "date",
  "boolean",
  "select",
]);

export const sheetColumnSchema = z.object({
  key: z.string().trim().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/).max(50),
  label: z.string().trim().min(1).max(80),
  type: sheetColumnTypeSchema,
  options: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
  required: z.boolean().default(false),
});

export const createSheetSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional(),
  columns: z.array(sheetColumnSchema).min(1).max(40),
});

export const updateSheetSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(500).optional(),
  columns: z.array(sheetColumnSchema).min(1).max(40).optional(),
});

export const upsertSheetRowSchema = z.object({
  id: z.string().uuid().optional(),
  values: z.record(z.unknown()),
  clientUpdatedAt: z.string().datetime().optional(),
});

export const sheetExportQuerySchema = z.object({
  format: z.enum(["xlsx", "csv", "pdf"]).default("xlsx"),
});

export type CreateSheetInput = z.infer<typeof createSheetSchema>;
export type SheetColumnInput = z.infer<typeof sheetColumnSchema>;
