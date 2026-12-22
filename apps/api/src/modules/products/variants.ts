import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export async function listVariants(tx: TenantDb, storeId: string, productId: string) {
  return tx.productVariant.findMany({
    where: { storeId, productId },
    orderBy: { createdAt: "asc" },
  });
}

export async function createVariant(
  tx: TenantDb,
  storeId: string,
  productId: string,
  input: {
    name: string;
    sku?: string;
    priceKes: number;
    costKes?: number;
    stockQty?: number;
    lowStockThreshold?: number;
    expiryDate?: string | null;
    isActive?: boolean;
  },
) {
  const product = await tx.product.findFirst({
    where: { id: productId, storeId },
  });
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");

  return tx.productVariant.create({
    data: {
      storeId,
      productId,
      name: input.name.trim(),
      sku: input.sku?.trim(),
      priceKes: input.priceKes,
      costKes: input.costKes ?? null,
      stockQty: input.stockQty ?? 0,
      lowStockThreshold: input.lowStockThreshold ?? 5,
      expiryDate: input.expiryDate ? new Date(input.expiryDate) : null,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateVariant(
  tx: TenantDb,
  storeId: string,
  variantId: string,
  input: Partial<{
    name: string;
    sku: string;
    priceKes: number;
    costKes: number;
    stockQty: number;
    lowStockThreshold: number;
    expiryDate: string | null;
    isActive: boolean;
  }>,
) {
  const existing = await tx.productVariant.findFirst({
    where: { id: variantId, storeId },
  });
  if (!existing) throw new AppError(404, "VARIANT_NOT_FOUND", "Variant not found");

  return tx.productVariant.update({
    where: { id: variantId, storeId },
    data: {
      name: input.name?.trim(),
      sku: input.sku,
      priceKes: input.priceKes,
      costKes: input.costKes,
      stockQty: input.stockQty,
      lowStockThreshold: input.lowStockThreshold,
      expiryDate:
        input.expiryDate === undefined
          ? undefined
          : input.expiryDate === null
            ? null
            : new Date(input.expiryDate),
      isActive: input.isActive,
    },
  });
}

export async function deleteVariant(tx: TenantDb, storeId: string, variantId: string) {
  const existing = await tx.productVariant.findFirst({
    where: { id: variantId, storeId },
  });
  if (!existing) throw new AppError(404, "VARIANT_NOT_FOUND", "Variant not found");
  await tx.productVariant.delete({ where: { id: variantId, storeId } });
  return { id: variantId };
}