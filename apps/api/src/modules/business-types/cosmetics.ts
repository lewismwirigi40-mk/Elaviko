import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { TIER_SPEC, type TierSlug } from "@elaviko/shared";

export async function createVariantForCosmetics(
  tx: TenantDb,
  storeId: string,
  tier: TierSlug,
  productId: string,
  input: { name: string; priceKes: number; stockQty: number; expiryDate?: string | null },
) {
  if (!TIER_SPEC[tier].perType.cosmetics.variants) {
    throw new AppError(
      403,
      "TIER_FEATURE_VARIANTS",
      "Variants (shade/size) are available from Basic plan upward.",
    );
  }
  return tx.productVariant.create({
    data: {
      storeId,
      productId,
      name: input.name.trim(),
      priceKes: input.priceKes,
      stockQty: input.stockQty,
      expiryDate: input.expiryDate ? new Date(input.expiryDate) : null,
    },
  });
}

export async function getExpiryRisk(tx: TenantDb, storeId: string, tier: TierSlug) {
  if (!TIER_SPEC[tier].perType.cosmetics.expiry) {
    throw new AppError(
      403,
      "TIER_FEATURE_EXPIRY",
      "Expiry tracking is available on Premium.",
    );
  }
  const soon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  return tx.productVariant.findMany({
    where: {
      storeId,
      expiryDate: { not: null, lte: soon },
      stockQty: { gt: 0 },
    },
    orderBy: { expiryDate: "asc" },
    include: { product: true },
  });
}

export async function getDeadStock(tx: TenantDb, storeId: string, days = 60) {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const products = await tx.product.findMany({
    where: { storeId, isActive: true, stockQty: { gt: 0 } },
    include: {
      orderItems: {
        where: { createdAt: { gte: cutoff } },
        select: { quantity: true },
      },
    },
  });

  return products
    .filter((p) => p.orderItems.length === 0)
    .map((p) => ({
      productId: p.id,
      name: p.name,
      stockQty: p.stockQty,
      priceKes: p.priceKes,
    }));
}