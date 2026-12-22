import { serviceDb } from "@elaviko/db";
import { REFERRAL_MILESTONES, addDays } from "@elaviko/shared";
import { extendGraceForReferral } from "../billing/grace.js";

/**
 * Paying referrals milestones:
 * 3 -> 1 month free, 10 -> total 3 months, 25 -> total 12 months.
 * Lifetime count, each milestone once. Premium doubles free days.
 */
export async function evaluateReferralMilestones(storeId: string): Promise<{
  appliedMilestones: number[];
  totalFreeDaysAdded: number;
}> {
  const store = await serviceDb.store.findUnique({ where: { id: storeId } });
  if (!store) return { appliedMilestones: [], totalFreeDaysAdded: 0 };

  const countedReferrals = await serviceDb.store.count({
    where: { referredByStoreId: storeId, referralStatus: "counted" },
  });

  const already = await serviceDb.referralReward.findMany({
    where: { storeId },
    select: { milestone: true },
  });
  const claimed = new Set(already.map((r) => r.milestone));

  const applied: number[] = [];
  let totalFreeDaysAdded = 0;

  for (const rule of REFERRAL_MILESTONES) {
    if (countedReferrals >= rule.referrals && !claimed.has(rule.referrals)) {
      const baseDays = rule.freeMonths * 30;
      const freeDays =
        store.tierSlug === "premium" && rule.referrals > 0
          ? baseDays * 2
          : baseDays;

      await serviceDb.referralReward.create({
        data: { storeId, milestone: rule.referrals, freeDays },
      });

      await extendGraceForReferral(storeId, freeDays);
      applied.push(rule.referrals);
      totalFreeDaysAdded += freeDays;
    }
  }

  return { appliedMilestones: applied, totalFreeDaysAdded };
}

export async function countReferralAsPaying(referredStoreId: string) {
  const store = await serviceDb.store.findUnique({
    where: { id: referredStoreId },
    select: { referredByStoreId: true, referralStatus: true },
  });
  if (!store?.referredByStoreId) return;
  if (store.referralStatus === "counted") return;

  await serviceDb.store.update({
    where: { id: referredStoreId },
    data: { referralStatus: "counted", referralCountedAt: new Date() },
  });

  await evaluateReferralMilestones(store.referredByStoreId);
}

export function daysUntilGraceEnds(graceEndsAt: Date): number {
  const diff = graceEndsAt.getTime() - Date.now();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (24 * 60 * 60 * 1000));
}

export { addDays };
