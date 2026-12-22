import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { REFERRED_FIRST_MONTH_DISCOUNT_PERCENT } from "@elaviko/shared";
import { countReferralAsPaying, evaluateReferralMilestones } from "./milestones.js";
import { evaluateReferralSignals } from "./flags.js";

export async function getMyReferralDashboard(storeId: string) {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: {
      id: true,
      referralCode: true,
      referredByStoreId: true,
      referralStatus: true,
    },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Store not found");

  const referredStores = await serviceDb.store.findMany({
    where: { referredByStoreId: storeId },
    select: {
      id: true,
      name: true,
      slug: true,
      referralStatus: true,
      referralCountedAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const rewards = await serviceDb.referralReward.findMany({
    where: { storeId },
    orderBy: { appliedAt: "desc" },
  });

  const counted = referredStores.filter((r) => r.referralStatus === "counted").length;

  return {
    referralCode: store.referralCode,
    countedReferrals: counted,
    referredStores,
    rewards,
    firstMonthDiscountPercent: REFERRED_FIRST_MONTH_DISCOUNT_PERCENT,
  };
}

export async function applyReferralAtSignup(params: {
  newStoreId: string;
  referralCode: string;
  signals: {
    samePhone?: boolean;
    sameBusinessName?: boolean;
    sameMpesaNumber?: boolean;
    sameDevice?: boolean;
    sameIp?: boolean;
    sameEmailDomain?: boolean;
  };
}) {
  const referrer = await serviceDb.store.findUnique({
    where: { referralCode: params.referralCode.trim().toUpperCase() },
  });
  if (!referrer) {
    throw new AppError(404, "REFERRAL_NOT_FOUND", "Referral code not found");
  }
  if (referrer.id === params.newStoreId) {
    throw new AppError(400, "SELF_REFERRAL", "You cannot refer yourself");
  }

  await serviceDb.store.update({
    where: { id: params.newStoreId },
    data: {
      referredByStoreId: referrer.id,
      referralStatus: "pending",
    },
  });

  const flagResult = await evaluateReferralSignals({
    storeId: referrer.id,
    referredStoreId: params.newStoreId,
    signalCount: 0,
    signals: params.signals,
  });

  if (flagResult.flagged) {
    await serviceDb.store.update({
      where: { id: params.newStoreId },
      data: { referralStatus: "flagged" },
    });
  }

  return { referrerId: referrer.id, flagged: flagResult.flagged };
}

export { countReferralAsPaying, evaluateReferralMilestones };
