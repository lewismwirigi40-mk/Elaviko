import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { TIER_SPEC, type TierSlug } from "@elaviko/shared";

export async function createHotelTableQr(
  tx: TenantDb,
  storeId: string,
  tier: TierSlug,
  label: string,
) {
  const maxQrs = TIER_SPEC[tier].perType.hotel.tableQrs;
  if (maxQrs !== null) {
    const count = await tx.table.count({ where: { storeId } });
    if (count >= maxQrs) {
      throw new AppError(
        403,
        "TIER_LIMIT_TABLE_QRS",
        `Your ${tier} plan allows up to ${maxQrs} table QR(s).`,
      );
    }
  }
  return tx.table.create({
    data: { storeId, label: label.trim() },
  });
}

export async function createHotelZone(
  tx: TenantDb,
  storeId: string,
  tier: TierSlug,
  input: { name: string; deliveryFeeKes?: number },
) {
  const maxZones = TIER_SPEC[tier].perType.hotel.zones;
  if (maxZones !== null) {
    const count = await tx.deliveryZone.count({ where: { storeId } });
    if (count >= maxZones) {
      throw new AppError(
        403,
        "TIER_LIMIT_ZONES",
        `Your ${tier} plan allows ${maxZones} delivery zone(s).`,
      );
    }
  }
  return tx.deliveryZone.create({
    data: {
      storeId,
      name: input.name.trim(),
      deliveryFeeKes: input.deliveryFeeKes ?? 0,
    },
  });
}

export async function getHotelReport(tx: TenantDb, storeId: string, from: Date, to: Date) {
  const orders = await tx.order.findMany({
    where: { storeId, createdAt: { gte: from, lte: to }, state: { not: "cancelled" } },
    include: { payments: true, items: true },
  });

  const paymentSplit = {
    cash: 0,
    stk: 0,
    manual: 0,
    card: 0,
  };
  for (const o of orders) {
    for (const p of o.payments) {
      if (p.status === "confirmed") {
        paymentSplit[p.method] = (paymentSplit[p.method] ?? 0) + p.amountKes;
      }
    }
  }

  const totalValue = orders.reduce((s, o) => s + o.totalKes, 0);
  const avgOrderValue = orders.length > 0 ? Math.round(totalValue / orders.length) : 0;

  return {
    ordersCount: orders.length,
    totalValueKes: totalValue,
    avgOrderValueKes: avgOrderValue,
    paymentSplit,
  };
}