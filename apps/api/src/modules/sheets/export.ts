import type { TenantDb } from "@elaviko/db";
import type { SheetColumnInput } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

function csvEscape(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function exportSheetCsv(
  tx: TenantDb,
  storeId: string,
  sheetId: string,
): Promise<{ fileName: string; mimeType: string; content: string }> {
  const sheet = await tx.sheet.findFirst({
    where: { id: sheetId, storeId },
    include: { rows: { orderBy: { createdAt: "asc" } } },
  });
  if (!sheet) throw new AppError(404, "SHEET_NOT_FOUND", "Sheet not found");

  const columns = sheet.columns as unknown as SheetColumnInput[];
  const header = columns.map((c) => csvEscape(c.label)).join(",");
  const lines = sheet.rows.map((row) => {
    const values = row.values as Record<string, unknown>;
    return columns.map((c) => csvEscape(values[c.key])).join(",");
  });

  return {
    fileName: `${sheet.name.replace(/[^a-z0-9-_]+/gi, "-")}.csv`,
    mimeType: "text/csv; charset=utf-8",
    content: [header, ...lines].join("\r\n"),
  };
}

export async function exportSheetJson(
  tx: TenantDb,
  storeId: string,
  sheetId: string,
): Promise<{ fileName: string; content: unknown }> {
  const sheet = await tx.sheet.findFirst({
    where: { id: sheetId, storeId },
    include: { rows: { orderBy: { createdAt: "asc" } } },
  });
  if (!sheet) throw new AppError(404, "SHEET_NOT_FOUND", "Sheet not found");

  return {
    fileName: `${sheet.name.replace(/[^a-z0-9-_]+/gi, "-")}.json`,
    content: {
      name: sheet.name,
      columns: sheet.columns,
      rows: sheet.rows.map((r) => ({ id: r.id, values: r.values, updatedAt: r.updatedAt })),
    },
  };
}