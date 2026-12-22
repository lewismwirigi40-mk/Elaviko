import { serviceDb } from "@elaviko/db";
import { addDays, STOREFRONT_PAUSE_DAYS_AFTER_GRACE } from "@elaviko/shared";

/**
 * Server-side portal lock enforcement.
 * When a paid plan or grace lapses, the vendor portal is locked behind pricing.
 * Data is frozen, never deleted, exportable while locked.
 */
export async function enforceBillingLocks(): Promise<{
  lockedCount: number;
  pausedCount: number;
}> {
  const now = new Date();

  const expiredStores = await serviceDb.store.findMany({
    where: {
      isCompanyStore: false,
      tierSlug: { notIn: ["free", "lifetime"] },
      lockedAt: null,
      graceEndsAt: { lt: now },
    },
    select: { id: true, graceEndsAt: true, storefrontPausedAt: true },
  });

  let lockedCount = 0;
  let pausedCount = 0;

  for (const store of expiredStores) {
    await serviceDb.store.update({
      where: { id: store.id },
      data: { lockedAt: now },
    });
    await serviceDb.auditLog.create({
      data: {
        storeId: store.id,
        actorType: "system",
        action: "billing.portal.locked",
        entityType: "Store",
        entityId: store.id,
        after: { lockedAt: now.toISOString() },
      },
    });
    lockedCount++;

    const pauseAt = addDays(store.graceEndsAt, STOREFRONT_PAUSE_DAYS_AFTER_GRACE);
    if (!store.storefrontPausedAt && now >= pauseAt) {
      await serviceDb.store.update({
        where: { id: store.id },
        data: { storefrontPausedAt: now },
      });
      pausedCount++;
    }
  }

  return { lockedCount, pausedCount };
}

export async function isPortalLocked(storeId: string): Promise<boolean> {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: { lockedAt: true, tierSlug: true, graceEndsAt: true },
  });
  if (!store) return true;
  if (store.tierSlug === "free" || store.tierSlug === "lifetime") return false;
  if (store.lockedAt) return true;
  return store.graceEndsAt.getTime() < Date.now();
}
