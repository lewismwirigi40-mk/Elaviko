import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { TIER_SPEC, type TierSlug } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export async function retailStockValue(tx: TenantDb, storeId: string) {
  const products = await tx.product.findMany({
    where: { storeId, isActive: true },
    select: { priceKes: true, costKes: true, stockQty: true },
  });
  let retailValue = 0;
  let costValue = 0;
  for (const p of products) {
    retailValue += p.priceKes * p.stockQty;
    costValue += (p.costKes ?? 0) * p.stockQty;
  }
  return {
    retailValueKes: retailValue,
    costValueKes: costValue,
    marginKes: retailValue - costValue,
    marginPercent: retailValue > 0 ? Math.round(((retailValue - costValue) / retailValue) * 100) : 0,
  };
}

export async function stockTake(
  tx: TenantDb,
  storeId: string,
  actorId: string,
  input: { productId: string; countedQty: number; reason?: string },
) {
  const product = await tx.product.findFirst({
    where: { id: input.productId, storeId },
  });
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");

  const delta = input.countedQty - product.stockQty;
  if (delta === 0) return { product, delta: 0 };

  await tx.product.update({
    where: { id: product.id, storeId },
    data: { stockQty: input.countedQty },
  });

  const log = await tx.stockLog.create({
    data: {
      storeId,
      productId: product.id,
      delta,
      reason: input.reason ?? "Stock take adjustment",
      actorId,
    },
  });

  return { product: { ...product, stockQty: input.countedQty }, delta, log };
}

export async function bulkPricing(
  tx: TenantDb,
  storeId: string,
  tier: TierSlug,
  input: { productIds: string[]; mode: "set" | "increase_percent" | "decrease_percent"; value: number },
) {
  if (!TIER_SPEC[tier].perType.retail.bulkPricing) {
    throw new AppError(
      403,
      "TIER_FEATURE_BULK_PRICING",
      "Bulk pricing is available on Premium.",
    );
  }

  const products = await tx.product.findMany({
    where: { storeId, id: { in: input.productIds } },
  });

  for (const p of products) {
    let newPrice = p.priceKes;
    if (input.mode === "set") newPrice = Math.round(input.value);
    if (input.mode === "increase_percent")
      newPrice = Math.round(p.priceKes * (1 + input.value / 100));
    if (input.mode === "decrease_percent")
      newPrice = Math.round(p.priceKes * (1 - input.value / 100));

    await tx.product.update({
      where: { id: p.id, storeId },
      data: { priceKes: Math.max(0, newPrice) },
    });
  }

  return { updatedCount: products.length };
}

export async function createBranchTransfer(
  tx: TenantDb,
  storeId: string,
  tier: TierSlug,
  actorId: string,
  input: {
    fromBranchId: string;
    toBranchId: string;
    productId: string;
    variantId?: string | null;
    quantity: number;
    note?: string;
  },
) {
  if (!TIER_SPEC[tier].perType.retail.branchTransfers) {
    throw new AppError(
      403,
      "TIER_FEATURE_BRANCH_TRANSFERS",
      "Branch transfers are available on Premium.",
    );
  }
  if (input.fromBranchId === input.toBranchId) {
    throw new AppError(400, "SAME_BRANCH", "Source and destination branches must differ");
  }
  const product = await tx.product.findFirst({
    where: { id: input.productId, storeId },
  });
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");

  return tx.branchTransfer.create({
    data: {
      storeId,
      fromBranchId: input.fromBranchId,
      toBranchId: input.toBranchId,
      productId: input.productId,
      variantId: input.variantId ?? null,
      quantity: input.quantity,
      note: input.note,
      actorId,
    },
  });
}

export async function listSuppliers(tx: TenantDb, storeId: string) {
  return tx.supplier.findMany({
    where: { storeId },
    orderBy: { name: "asc" },
  });
}

export async function createSupplier(
  tx: TenantDb,
  storeId: string,
  input: { name: string; phone?: string; email?: string; note?: string },
) {
  return tx.supplier.create({
    data: {
      storeId,
      name: input.name.trim(),
      phone: input.phone?.trim(),
      email: input.email?.trim(),
      note: input.note,
    },
  });
}