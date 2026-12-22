import { serviceDb } from "@elaviko/db";
import { evaluateReferralMilestones } from "../modules/referrals/milestones.js";

/**
 * Scans stores with pending referrals whose grace ended and paid, then evaluates milestones.
 * Transactional & idempotent via unique (storeId, milestone) in ReferralReward.
 */
export async function runReferralRollupJob(): Promise<{
  evaluated: number;
  rewardsApplied: number;
}> {
  const pending = await serviceDb.store.findMany({
    where: {
      referralStatus: "pending",
      referredByStoreId: { not: null },
      graceEndsAt: { lt: new Date() },
    },
    select: { id: true, referredByStoreId: true },
  });

  let evaluated = 0;
  let rewardsApplied = 0;

  for (const store of pending) {
    if (!store.referredByStoreId) continue;
    const paid = await serviceDb.payment.findFirst({
      where: {
        storeId: store.id,
        purpose: "subscription",
        status: "confirmed",
      },
    });
    if (!paid) continue;

    await serviceDb.store.update({
      where: { id: store.id },
      data: { referralStatus: "counted", referralCountedAt: new Date() },
    });

    const res = await evaluateReferralMilestones(store.referredByStoreId);
    rewardsApplied += res.appliedMilestones.length;
    evaluated++;
  }

  return { evaluated, rewardsApplied };
}
