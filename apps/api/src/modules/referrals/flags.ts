import { serviceDb } from "@elaviko/db";

export interface ReferralFlagSignals {
  samePhone?: boolean;
  sameBusinessName?: boolean;
  sameMpesaNumber?: boolean;
  sameDevice?: boolean;
  sameIp?: boolean;
  sameEmailDomain?: boolean;
}

/**
 * Flags accounts matching two or more signals for admin review:
 * phone, business name, M-Pesa number, device, IP, email.
 */
export async function evaluateReferralSignals(params: {
  storeId: string;
  referredStoreId: string;
  signalCount: number;
  signals: ReferralFlagSignals;
}): Promise<{ flagged: boolean; flagId?: string }> {
  const threshold = Number(
    (await serviceDb.globalSetting.findUnique({ where: { key: "referral.rules" } }))
      ?.value &&
      ((await serviceDb.globalSetting.findUnique({ where: { key: "referral.rules" } }))!
        .value as { flagSignalThreshold?: number }).flagSignalThreshold,
  ) || 2;

  const matchedSignals = Object.entries(params.signals).filter(([, v]) => Boolean(v));

  if (matchedSignals.length < threshold) {
    return { flagged: false };
  }

  const existing = await serviceDb.referralFlag.findFirst({
    where: {
      storeId: params.storeId,
      referredStoreId: params.referredStoreId,
      status: "pending",
    },
  });

  if (existing) {
    return { flagged: true, flagId: existing.id };
  }

  const flag = await serviceDb.referralFlag.create({
    data: {
      storeId: params.storeId,
      referredStoreId: params.referredStoreId,
      signals: params.signals as object,
      status: "pending",
    },
  });

  return { flagged: true, flagId: flag.id };
}

export async function reviewReferralFlag(params: {
  flagId: string;
  decision: "approve" | "reject" | "dismiss";
  reason: string;
  actorId: string;
}) {
  const flag = await serviceDb.referralFlag.findUnique({
    where: { id: params.flagId },
  });
  if (!flag) return null;

  return serviceDb.referralFlag.update({
    where: { id: flag.id },
    data: {
      status:
        params.decision === "approve"
          ? "approved"
          : params.decision === "reject"
            ? "rejected"
            : "dismissed",
      reviewedBy: params.actorId,
      reviewedAt: new Date(),
      reviewReason: params.reason,
    },
  });
}
