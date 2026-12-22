import { serviceDb } from "@elaviko/db";
import { reviewReferralFlag } from "../referrals/flags.js";

export async function listReferralFlags(status?: string) {
  return serviceDb.referralFlag.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function adminReviewReferralFlag(params: {
  flagId: string;
  decision: "approve" | "reject" | "dismiss";
  reason: string;
  actorId: string;
}) {
  const flag = await serviceDb.referralFlag.findUnique({ where: { id: params.flagId } });
  if (!flag) return { ok: false, error: "NOT_FOUND" };

  const updated = await reviewReferralFlag({
    flagId: params.flagId,
    decision: params.decision,
    reason: params.reason,
    actorId: params.actorId,
  });

  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });

  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorId: params.actorId,
        actorType: "admin",
        action: "admin.referral_flag.review",
        entityType: "ReferralFlag",
        entityId: params.flagId,
        after: { decision: params.decision, reason: params.reason },
      },
    });
  }

  return { ok: true, flag: updated };
}
