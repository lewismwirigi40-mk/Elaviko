import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export async function getPublicStoreBySlug(slug: string) {
  const store = await serviceDb.store.findUnique({
    where: { slug },
    include: {
      categories: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      settings: {
        where: {
          key: { in: ["branding", "contact", "hours", "socials", "membership", "manual_payment", "delivery", "daraja"] },
        },
      },
    },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Storefront not found");

  const settingsMap: Record<string, unknown> = {};
  for (const s of store.settings) settingsMap[s.key] = s.value;

  const daraja = settingsMap.daraja as { enabled?: boolean } | undefined;
  const manual = settingsMap.manual_payment as { enabled?: boolean } | undefined;

  return {
    id: store.id,
    slug: store.slug,
    name: store.name,
    businessType: store.businessType,
    tierSlug: store.tierSlug,
    isCompanyStore: store.isCompanyStore,
    locationText: store.locationText,
    storefrontPaused: Boolean(store.storefrontPausedAt),
    categories: store.categories,
    settings: settingsMap,
    stkEnabled: Boolean(daraja?.enabled),
    manualPaymentEnabled: manual?.enabled ?? true,
  };
}

export async function listPublicProducts(
  slug: string,
  query: {
    categorySlug?: string;
    search?: string;
    kind?: string;
    page?: number;
    pageSize?: number;
  },
) {
  const store = await serviceDb.store.findUnique({
    where: { slug },
    select: { id: true, storefrontPausedAt: true, tierSlug: true },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Storefront not found");

  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 24));

  const where = {
    storeId: store.id,
    isActive: true,
    ...(query.categorySlug ? { category: { slug: query.categorySlug } } : {}),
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
    serviceDb.product.count({ where }),
    serviceDb.product.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: { createdAt: "asc" } },
      },
    }),
  ]);

  return {
    storefrontPaused: Boolean(store.storefrontPausedAt),
    items,
    page,
    pageSize,
    total,
  };
}

export async function getPublicProduct(slug: string, productSlug: string) {
  const store = await serviceDb.store.findUnique({
    where: { slug },
    select: { id: true, name: true, slug: true, storefrontPausedAt: true },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Storefront not found");

  const product = await serviceDb.product.findFirst({
    where: { storeId: store.id, slug: productSlug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");

  return { store, product };
}

export async function listDirectory(query: {
  businessType?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(60, Math.max(1, query.pageSize ?? 24));

  const where = {
    isDirectoryListed: true,
    ...(query.businessType ? { businessType: query.businessType as never } : {}),
    ...(query.search
      ? { name: { contains: query.search, mode: "insensitive" as const } }
      : {}),
  };

  const [total, items] = await Promise.all([
    serviceDb.store.count({ where }),
    serviceDb.store.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        slug: true,
        name: true,
        businessType: true,
        locationText: true,
        settings: { where: { key: "branding" } },
      },
    }),
  ]);

  return { items, page, pageSize, total };
}
