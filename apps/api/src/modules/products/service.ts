import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { TIER_SPEC, type TierSlug, type CreateProductInput } from "@elaviko/shared";
import { toSlug, ensureUniqueSlug } from "../../lib/slug.js";
import { AppError } from "../../plugins/error.js";

async function getStoreTier(storeId: string): Promise<TierSlug> {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: { tierSlug: true },
  });
  return (store?.tierSlug ?? "free") as TierSlug;
}

function productLimitFor(tier: TierSlug): number | null {
  return TIER_SPEC[tier].products;
}

function imageLimitFor(tier: TierSlug): number {
  return TIER_SPEC[tier].imagesPerProduct;
}

export async function listProducts(
  tx: TenantDb,
  storeId: string,
  query: {
    categoryId?: string;
    search?: string;
    kind?: string;
    includeInactive?: boolean;
    page?: number;
    pageSize?: number;
  },
) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));
  const where = {
    storeId,
    ...(query.includeInactive ? {} : { isActive: true }),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.kind ? { kind: query.kind as never } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" as const } },
            { description: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    tx.product.count({ where }),
    tx.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { createdAt: "asc" } },
      },
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function getProduct(tx: TenantDb, storeId: string, id: string) {
  const product = await tx.product.findFirst({
    where: { id, storeId },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
  return product;
}

export async function createProduct(
  tx: TenantDb,
  storeId: string,
  input: CreateProductInput,
) {
  const tier = await getStoreTier(storeId);
  const limit = productLimitFor(tier);
  if (limit !== null) {
    const count = await tx.product.count({ where: { storeId } });
    if (count >= limit) {
      throw new AppError(
        403,
        "TIER_LIMIT_PRODUCTS",
        `Your ${tier} plan allows up to ${limit} products. Upgrade to add more.`,
      );
    }
  }

  const maxImages = imageLimitFor(tier);
  if (input.imageUrls.length > maxImages) {
    throw new AppError(
      403,
      "TIER_LIMIT_IMAGES",
      `Your ${tier} plan allows ${maxImages} image(s) per product.`,
    );
  }

  const baseSlug = input.slug?.trim() || toSlug(input.name);
  const slug = await ensureUniqueSlug(baseSlug, async (candidate) => {
    const found = await tx.product.findUnique({
      where: { storeId_slug: { storeId, slug: candidate } },
    });
    return Boolean(found);
  });

  const product = await tx.product.create({
    data: {
      storeId,
      categoryId: input.categoryId ?? null,
      name: input.name.trim(),
      slug,
      kind: input.kind,
      description: input.description,
      priceKes: input.priceKes,
      compareAtPriceKes: input.compareAtPriceKes ?? null,
      costKes: input.costKes ?? null,
      stockQty: input.stockQty,
      lowStockThreshold: input.lowStockThreshold,
      durationMinutes: input.durationMinutes ?? null,
      prepTimeMinutes: input.prepTimeMinutes ?? null,
      soldOut: input.soldOut,
      isActive: input.isActive,
      isFeatured: input.isFeatured,
      comboItemIds: input.comboItemIds,
      images: {
        create: input.imageUrls.map((url, idx) => ({
          storeId,
          url,
          sortOrder: idx,
        })),
      },
      variants: {
        create: input.variants.map((v) => ({
          storeId,
          name: v.name,
          sku: v.sku,
          priceKes: v.priceKes,
          costKes: v.costKes,
          stockQty: v.stockQty,
          lowStockThreshold: v.lowStockThreshold,
          expiryDate: v.expiryDate ? new Date(v.expiryDate) : null,
          isActive: v.isActive,
        })),
      },
    },
    include: { category: true, images: true, variants: true },
  });

  return product;
}

export async function updateProduct(
  tx: TenantDb,
  storeId: string,
  id: string,
  input: Partial<CreateProductInput>,
) {
  const existing = await tx.product.findFirst({ where: { id, storeId } });
  if (!existing) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");

  const tier = await getStoreTier(storeId);
  const maxImages = imageLimitFor(tier);
  if (input.imageUrls && input.imageUrls.length > maxImages) {
    throw new AppError(
      403,
      "TIER_LIMIT_IMAGES",
      `Your ${tier} plan allows ${maxImages} image(s) per product.`,
    );
  }

  const updated = await tx.product.update({
    where: { id, storeId },
    data: {
      categoryId: input.categoryId,
      name: input.name?.trim(),
      description: input.description,
      priceKes: input.priceKes,
      compareAtPriceKes: input.compareAtPriceKes,
      costKes: input.costKes,
      stockQty: input.stockQty,
      lowStockThreshold: input.lowStockThreshold,
      durationMinutes: input.durationMinutes,
      prepTimeMinutes: input.prepTimeMinutes,
      soldOut: input.soldOut,
      isActive: input.isActive,
      isFeatured: input.isFeatured,
      comboItemIds: input.comboItemIds,
    },
    include: { category: true, images: true, variants: true },
  });

  if (input.imageUrls) {
    await tx.productImage.deleteMany({ where: { productId: id, storeId } });
    if (input.imageUrls.length > 0) {
      await tx.productImage.createMany({
        data: input.imageUrls.map((url, idx) => ({
          storeId,
          productId: id,
          url,
          sortOrder: idx,
        })),
      });
    }
  }

  return updated;
}

export async function deleteProduct(tx: TenantDb, storeId: string, id: string) {
  const existing = await tx.product.findFirst({ where: { id, storeId } });
  if (!existing) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
  await tx.product.delete({ where: { id, storeId } });
  return { id };
}