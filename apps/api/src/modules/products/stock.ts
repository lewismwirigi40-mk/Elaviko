import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export async function adjustStock(
  tx: TenantDb,
  storeId: string,
  actorId: string,
  input: {
    productId: string;
    variantId?: string | null;
    delta: number;
    reason: string;
    unitCostKes?: number;
    supplierId?: string | null;
    branchId?: string | null;
  },
) {
  const product = await tx.product.findFirst({
    where: { id: input.productId, storeId },
  });
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");

  if (input.variantId) {
    const variant = await tx.productVariant.findFirst({
      where: { id: input.variantId, storeId, productId: input.productId },
    });
    if (!variant) throw new AppError(404, "VARIANT_NOT_FOUND", "Variant not found");

    const nextQty = variant.stockQty + input.delta;
    if (nextQty < 0) {
      throw new AppError(400, "NEGATIVE_STOCK", "Stock cannot go below zero");
    }

    await tx.productVariant.update({
      where: { id: variant.id, storeId },
      data: { stockQty: nextQty },
    });
  } else {
    const nextQty = product.stockQty + input.delta;
    if (nextQty < 0) {
      throw new AppError(400, "NEGATIVE_STOCK", "Stock cannot go below zero");
    }
    await tx.product.update({
      where: { id: product.id, storeId },
      data: { stockQty: nextQty },
    });
  }

  return tx.stockLog.create({
    data: {
      storeId,
      branchId: input.branchId ?? null,
      productId: input.productId,
      variantId: input.variantId ?? null,
      supplierId: input.supplierId ?? null,
      delta: input.delta,
      reason: input.reason,
      unitCostKes: input.unitCostKes ?? null,
      actorId,
    },
  });
}

export async function listStockLogs(
  tx: TenantDb,
  storeId: string,
  opts: { productId?: string; page?: number; pageSize?: number } = {},
) {
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, opts.pageSize ?? 25));
  const where = {
    storeId,
    ...(opts.productId ? { productId: opts.productId } : {}),
  };

  const [total, items] = await Promise.all([
    tx.stockLog.count({ where }),
    tx.stockLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { product: true, variant: true, supplier: true },
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function listLowStock(tx: TenantDb, storeId: string) {
  const products = await tx.product.findMany({
    where: { storeId, isActive: true },
    include: { variants: true },
  });

  const low: Array<{
    productId: string;
    productName: string;
    variantId: string | null;
    variantName: string | null;
    stockQty: number;
    threshold: number;
  }> = [];

  for (const p of products) {
    if (p.variants.length === 0) {
      if (p.stockQty <= p.lowStockThreshold) {
        low.push({
          productId: p.id,
          productName: p.name,
          variantId: null,
          variantName: null,
          stockQty: p.stockQty,
          threshold: p.lowStockThreshold,
        });
      }
    } else {
      for (const v of p.variants) {
        if (v.stockQty <= v.lowStockThreshold) {
          low.push({
            productId: p.id,
            productName: p.name,
            variantId: v.id,
            variantName: v.name,
            stockQty: v.stockQty,
            threshold: v.lowStockThreshold,
          });
        }
      }
    }
  }

  return low;
}