import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import type { TierSlug } from "@elaviko/shared";

export async function listPublicPlans() {
  return serviceDb.tierConfig.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getPlanBySlug(slug: TierSlug) {
  const plan = await serviceDb.tierConfig.findUnique({ where: { slug } });
  if (!plan || !plan.isActive) {
    throw new AppError(404, "PLAN_NOT_FOUND", "Plan not found");
  }
  return plan;
}

export async function computePlanAmount(
  slug: TierSlug,
  cycle: "monthly" | "annual" | "lifetime",
): Promise<number> {
  const plan = await getPlanBySlug(slug);
  if (cycle === "monthly") return plan.priceMonthlyKes;
  if (cycle === "annual") return plan.priceAnnualKes;
  if (!plan.priceLifetimeKes) {
    throw new AppError(400, "LIFETIME_UNAVAILABLE", "Lifetime plan is not available");
  }
  return plan.priceLifetimeKes;
}

export async function activateStorePlan(params: {
  storeId: string;
  tierSlug: TierSlug;
  cycle: "monthly" | "annual" | "lifetime";
  amountKes: number;
  paymentId?: string | null;
}) {
  const now = new Date();
  const endsAt =
    params.cycle === "monthly"
      ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      : params.cycle === "annual"
        ? new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)
        : null;

  await serviceDb.$transaction(async (tx) => {
    await tx.store.update({
      where: { id: params.storeId },
      data: {
        tierSlug: params.tierSlug,
        lockedAt: null,
        graceStartedAt: now,
        graceEndsAt:
          endsAt ?? new Date(now.getTime() + 100 * 365 * 24 * 60 * 60 * 1000),
      },
    });

    await tx.storeSubscription.create({
      data: {
        storeId: params.storeId,
        tierSlug: params.tierSlug,
        billingCycle: params.cycle,
        amountKes: params.amountKes,
        startsAt: now,
        endsAt,
        paymentId: params.paymentId ?? null,
      },
    });

    await tx.auditLog.create({
      data: {
        storeId: params.storeId,
        actorType: "system",
        action: "billing.plan.activated",
        entityType: "Store",
        entityId: params.storeId,
        after: {
          tierSlug: params.tierSlug,
          cycle: params.cycle,
          amountKes: params.amountKes,
        },
      },
    });
  });

  return { storeId: params.storeId, tierSlug: params.tierSlug, endsAt };
}

export async function chooseFreePlan(storeId: string) {
  return activateStorePlan({
    storeId,
    tierSlug: "free",
    cycle: "monthly",
    amountKes: 0,
    paymentId: null,
  });
}
