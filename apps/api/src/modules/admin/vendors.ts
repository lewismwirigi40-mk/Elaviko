import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export async function listVendors(query: {
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));

  const where = {
    isCompanyStore: false,
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" as const } },
            { slug: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    serviceDb.store.count({ where }),
    serviceDb.store.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        users: {
          where: { role: "owner" },
          select: { id: true, email: true, name: true },
        },
        _count: { select: { products: true, orders: true } },
      },
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function getVendorDetail(storeId: string) {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    include: {
      users: true,
      branches: true,
      subscriptions: { orderBy: { createdAt: "desc" }, take: 10 },
      _count: { select: { products: true, orders: true, members: true } },
    },
  });
  if (!store) throw new AppError(404, "VENDOR_NOT_FOUND", "Vendor not found");
  return store;
}

export async function adminVendorAction(params: {
  storeId: string;
  action: "lock" | "unlock" | "override_tier" | "soft_delete" | "restore" | "pause_storefront";
  tierSlug?: "free" | "basic" | "premium" | "lifetime";
  reason: string;
  actorId: string;
}) {
  const store = await serviceDb.store.findUnique({ where: { id: params.storeId } });
  if (!store) throw new AppError(404, "VENDOR_NOT_FOUND", "Vendor not found");

  const before = {
    lockedAt: store.lockedAt,
    tierSlug: store.tierSlug,
    storefrontPausedAt: store.storefrontPausedAt,
    isActive: (store as unknown as { isActive?: boolean }).isActive,
  };

  if (params.action === "lock") {
    await serviceDb.store.update({
      where: { id: store.id },
      data: { lockedAt: new Date() },
    });
  } else if (params.action === "unlock") {
    await serviceDb.store.update({
      where: { id: store.id },
      data: { lockedAt: null },
    });
  } else if (params.action === "pause_storefront") {
    await serviceDb.store.update({
      where: { id: store.id },
      data: { storefrontPausedAt: new Date() },
    });
  } else if (params.action === "restore") {
    await serviceDb.store.update({
      where: { id: store.id },
      data: { lockedAt: null, storefrontPausedAt: null },
    });
  } else if (params.action === "override_tier" && params.tierSlug) {
    await serviceDb.store.update({
      where: { id: store.id },
      data: { tierSlug: params.tierSlug, lockedAt: null },
    });
  }

  await serviceDb.auditLog.create({
    data: {
      storeId: store.id,
      actorId: params.actorId,
      actorType: "admin",
      action: `admin.vendor.${params.action}`,
      entityType: "Store",
      entityId: store.id,
      before: before as object,
      after: { action: params.action, tierSlug: params.tierSlug ?? null },
      reason: params.reason,
    },
  });

  return { ok: true, storeId: store.id, action: params.action };
}
