import { serviceDb } from "@elaviko/db";

export async function listAdminAuditLogs(query: {
  storeId?: string;
  action?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));

  const where = {
    ...(query.storeId ? { storeId: query.storeId } : {}),
    ...(query.action
      ? { action: { contains: query.action, mode: "insensitive" as const } }
      : {}),
  };

  const [total, items] = await Promise.all([
    serviceDb.auditLog.count({ where }),
    serviceDb.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        store: { select: { name: true, slug: true, isCompanyStore: true } },
      },
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function listSecurityEvents() {
  return serviceDb.auditLog.findMany({
    where: {
      action: {
        in: [
          "admin.vendor.impersonate",
          "admin.billing.lock",
          "admin.vendor.lock",
          "billing.portal.locked",
        ],
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}
