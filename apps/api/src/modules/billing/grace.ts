import { serviceDb } from "@elaviko/db";
import { addDays, daysRemaining, GRACE_WARNING_DAYS } from "@elaviko/shared";
import type { FastifyInstance } from "fastify";
import { getAuthFromRequest } from "../auth/session.js";

export function isStoreLocked(store: {
  lockedAt: Date | null;
  graceEndsAt: Date;
  tierSlug: string;
}): boolean {
  if (store.lockedAt) return true;
  if (store.tierSlug === "free" || store.tierSlug === "lifetime") return false;
  return store.graceEndsAt.getTime() < Date.now();
}

export async function getStoreBillingState(storeId: string) {
  const store = await serviceDb.store.findUnique({ where: { id: storeId } });
  if (!store) return null;

  const daysLeft = daysRemaining(store.graceEndsAt);
  const locked = isStoreLocked(store);
  const warning = GRACE_WARNING_DAYS.includes(daysLeft as 5 | 2);

  const storefrontPaused =
    store.graceEndsAt.getTime() + 7 * 24 * 60 * 60 * 1000 < Date.now() &&
    !store.lockedAt;

  return {
    storeId: store.id,
    tierSlug: store.tierSlug,
    graceStartedAt: store.graceStartedAt,
    graceEndsAt: store.graceEndsAt,
    daysLeft,
    locked,
    warning,
    storefrontPaused,
  };
}

export async function extendGraceForReferral(
  storeId: string,
  freeDays: number,
): Promise<void> {
  const store = await serviceDb.store.findUnique({ where: { id: storeId } });
  if (!store) return;
  const base = store.graceEndsAt > new Date() ? store.graceEndsAt : new Date();
  const newEnd = addDays(base, freeDays);
  await serviceDb.store.update({
    where: { id: storeId },
    data: { graceEndsAt: newEnd },
  });
}

export default async function billingGraceRoutes(app: FastifyInstance) {
  app.get("/api/billing/state", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const state = await getStoreBillingState(ctx.storeId);
    return reply.send({ ok: true, state });
  });
}
