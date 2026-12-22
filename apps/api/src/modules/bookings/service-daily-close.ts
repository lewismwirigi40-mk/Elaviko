import type { TenantDb } from "@elaviko/db";
import { nairobiDateKey, startOfNairobiDay, endOfNairobiDay } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export async function getDailyClosePreview(
  tx: TenantDb,
  storeId: string,
  businessDate?: string,
) {
  const date = businessDate ? new Date(`${businessDate}T12:00:00Z`) : new Date();
  if (Number.isNaN(date.getTime())) {
    throw new AppError(400, "INVALID_DATE", "Use YYYY-MM-DD for businessDate");
  }
  const key = nairobiDateKey(date);
  const from = startOfNairobiDay(date);
  const to = endOfNairobiDay(date);

  const payments = await tx.payment.findMany({
    where: { storeId, status: "confirmed", createdAt: { gte: from, lte: to } },
  });

  const expectedCashKes = payments
    .filter((p) => p.method === "cash")
    .reduce((sum, p) => sum + p.amountKes, 0);

  const existing = await tx.dailyClose.findUnique({
    where: { storeId_businessDate: { storeId, businessDate: key } },
  });

  return {
    businessDate: key,
    expectedCashKes,
    existingClose: existing,
  };
}

export async function saveDailyClose(
  tx: TenantDb,
  storeId: string,
  actorId: string,
  input: { businessDate: string; countedCashKes: number; notes?: string },
) {
  const date = new Date(`${input.businessDate}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(400, "INVALID_DATE", "Use YYYY-MM-DD for businessDate");
  }
  const key = nairobiDateKey(date);
  const from = startOfNairobiDay(date);
  const to = endOfNairobiDay(date);

  const payments = await tx.payment.findMany({
    where: { storeId, status: "confirmed", createdAt: { gte: from, lte: to } },
  });
  const expectedCashKes = payments
    .filter((p) => p.method === "cash")
    .reduce((sum, p) => sum + p.amountKes, 0);
  const differenceKes = input.countedCashKes - expectedCashKes;

  return tx.dailyClose.upsert({
    where: { storeId_businessDate: { storeId, businessDate: key } },
    update: {
      countedCashKes: input.countedCashKes,
      expectedCashKes,
      differenceKes,
      notes: input.notes,
      closedByUserId: actorId,
    },
    create: {
      storeId,
      businessDate: key,
      countedCashKes: input.countedCashKes,
      expectedCashKes,
      differenceKes,
      notes: input.notes,
      closedByUserId: actorId,
    },
  });
}