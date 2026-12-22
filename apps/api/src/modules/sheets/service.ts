import type { TenantDb } from "@elaviko/db";
import { TIER_SPEC, type TierSlug, type CreateSheetInput, type SheetColumnInput } from "@elaviko/shared";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

async function getTier(storeId: string): Promise<TierSlug> {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: { tierSlug: true },
  });
  return (store?.tierSlug ?? "free") as TierSlug;
}

export async function listSheets(tx: TenantDb, storeId: string) {
  return tx.sheet.findMany({
    where: { storeId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { rows: true } } },
  });
}

export async function getSheet(tx: TenantDb, storeId: string, sheetId: string) {
  const sheet = await tx.sheet.findFirst({
    where: { id: sheetId, storeId },
    include: { rows: { orderBy: { createdAt: "asc" } } },
  });
  if (!sheet) throw new AppError(404, "SHEET_NOT_FOUND", "Sheet not found");
  return sheet;
}

export async function createSheet(tx: TenantDb, storeId: string, input: CreateSheetInput) {
  const tier = await getTier(storeId);
  const maxSheets = TIER_SPEC[tier].sheets;
  if (maxSheets !== null) {
    const count = await tx.sheet.count({ where: { storeId } });
    if (count >= maxSheets) {
      throw new AppError(
        403,
        "TIER_LIMIT_SHEETS",
        `Your ${tier} plan allows up to ${maxSheets} sheet(s).`,
      );
    }
  }

  return tx.sheet.create({
    data: {
      storeId,
      name: input.name.trim(),
      description: input.description,
      columns: input.columns as unknown as object,
    },
  });
}

export async function updateSheet(
  tx: TenantDb,
  storeId: string,
  sheetId: string,
  input: Partial<{ name: string; description: string; columns: SheetColumnInput[] }>,
) {
  const existing = await tx.sheet.findFirst({ where: { id: sheetId, storeId } });
  if (!existing) throw new AppError(404, "SHEET_NOT_FOUND", "Sheet not found");

  return tx.sheet.update({
    where: { id: sheetId, storeId },
    data: {
      name: input.name?.trim(),
      description: input.description,
      columns: input.columns as unknown as object | undefined,
    },
  });
}

export async function deleteSheet(tx: TenantDb, storeId: string, sheetId: string) {
  const existing = await tx.sheet.findFirst({ where: { id: sheetId, storeId } });
  if (!existing) throw new AppError(404, "SHEET_NOT_FOUND", "Sheet not found");
  await tx.sheet.delete({ where: { id: sheetId, storeId } });
  return { id: sheetId };
}

export async function upsertSheetRow(
  tx: TenantDb,
  storeId: string,
  sheetId: string,
  input: { id?: string; values: Record<string, unknown> },
) {
  const sheet = await tx.sheet.findFirst({ where: { id: sheetId, storeId } });
  if (!sheet) throw new AppError(404, "SHEET_NOT_FOUND", "Sheet not found");

  const tier = await getTier(storeId);
  const maxRows = TIER_SPEC[tier].sheetRows;
  if (maxRows !== null && !input.id) {
    const count = await tx.sheetRow.count({ where: { storeId, sheetId } });
    if (count >= maxRows) {
      throw new AppError(
        403,
        "TIER_LIMIT_SHEET_ROWS",
        `Your ${tier} plan allows up to ${maxRows} rows per sheet.`,
      );
    }
  }

  if (input.id) {
    const existing = await tx.sheetRow.findFirst({
      where: { id: input.id, storeId, sheetId },
    });
    if (!existing) throw new AppError(404, "ROW_NOT_FOUND", "Row not found");

    return tx.sheetRow.update({
      where: { id: input.id, storeId },
      data: { values: input.values as object },
    });
  }

  return tx.sheetRow.create({
    data: {
      storeId,
      sheetId,
      values: input.values as object,
    },
  });
}

export async function deleteSheetRow(
  tx: TenantDb,
  storeId: string,
  sheetId: string,
  rowId: string,
) {
  const existing = await tx.sheetRow.findFirst({
    where: { id: rowId, storeId, sheetId },
  });
  if (!existing) throw new AppError(404, "ROW_NOT_FOUND", "Row not found");
  await tx.sheetRow.delete({ where: { id: rowId, storeId } });
  return { id: rowId };
}