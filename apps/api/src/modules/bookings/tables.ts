import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export async function listTables(tx: TenantDb, storeId: string) {
  return tx.table.findMany({
    where: { storeId },
    orderBy: { label: "asc" },
  });
}

export async function createTable(
  tx: TenantDb,
  storeId: string,
  input: { label: string; seats?: number; zoneId?: string | null },
) {
  const existing = await tx.table.findUnique({
    where: { storeId_label: { storeId, label: input.label.trim() } },
  });
  if (existing) throw new AppError(409, "TABLE_EXISTS", "A table with that label already exists");

  return tx.table.create({
    data: {
      storeId,
      label: input.label.trim(),
      seats: input.seats ?? 4,
      zoneId: input.zoneId ?? null,
    },
  });
}

export async function deleteTable(tx: TenantDb, storeId: string, tableId: string) {
  const existing = await tx.table.findFirst({ where: { id: tableId, storeId } });
  if (!existing) throw new AppError(404, "TABLE_NOT_FOUND", "Table not found");
  await tx.table.delete({ where: { id: tableId, storeId } });
  return { id: tableId };
}

export async function listZones(tx: TenantDb, storeId: string) {
  return tx.deliveryZone.findMany({
    where: { storeId },
    orderBy: { name: "asc" },
  });
}

export async function createZone(
  tx: TenantDb,
  storeId: string,
  input: { name: string; deliveryFeeKes?: number },
) {
  return tx.deliveryZone.create({
    data: {
      storeId,
      name: input.name.trim(),
      deliveryFeeKes: input.deliveryFeeKes ?? 0,
    },
  });
}

export async function deleteZone(tx: TenantDb, storeId: string, zoneId: string) {
  const existing = await tx.deliveryZone.findFirst({ where: { id: zoneId, storeId } });
  if (!existing) throw new AppError(404, "ZONE_NOT_FOUND", "Zone not found");
  await tx.deliveryZone.delete({ where: { id: zoneId, storeId } });
  return { id: zoneId };
}