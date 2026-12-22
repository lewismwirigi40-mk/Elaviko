import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { activateStorePlan } from "../billing/plans.js";
import type { TierSlug } from "@elaviko/shared";

export async function listAdminBillingOverview() {
  const [subscriptions, pendingStk, recentPayments] = await Promise.all([
    serviceDb.storeSubscription.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { store: { select: { name: true, slug: true } } },
    }),
    serviceDb.payment.findMany({
      where: { purpose: "subscription", status: "pending" },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    serviceDb.payment.findMany({
      where: { purpose: "subscription" },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return { subscriptions, pendingStk, recentPayments };
}

export async function confirmPlatformSubscriptionPayment(params: {
  paymentId: string;
  storeId: string;
  tierSlug: TierSlug;
  billingCycle: "monthly" | "annual" | "lifetime";
  amountKes: number;
  actorId: string;
}) {
  await serviceDb.payment.update({
    where: { id: params.paymentId },
    data: {
      status: "confirmed",
      confirmedAt: new Date(),
      confirmedByVendorId: params.actorId,
    },
  });

  await activateStorePlan({
    storeId: params.storeId,
    tierSlug: params.tierSlug,
    cycle: params.billingCycle,
    amountKes: params.amountKes,
    paymentId: params.paymentId,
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
        action: "admin.billing.confirm",
        entityType: "Payment",
        entityId: params.paymentId,
        after: {
          storeId: params.storeId,
          tierSlug: params.tierSlug,
          billingCycle: params.billingCycle,
          amountKes: params.amountKes,
        },
      },
    });
  }

  return { ok: true };
}

export async function markStoreLockedByAdmin(storeId: string, reason: string, actorId: string) {
  const store = await serviceDb.store.findUnique({ where: { id: storeId } });
  if (!store) throw new AppError(404, "VENDOR_NOT_FOUND", "Vendor not found");

  await serviceDb.store.update({
    where: { id: storeId },
    data: { lockedAt: new Date() },
  });

  await serviceDb.auditLog.create({
    data: {
      storeId,
      actorId,
      actorType: "admin",
      action: "admin.billing.lock",
      entityType: "Store",
      entityId: storeId,
      reason,
    },
  });

  return { ok: true };
}
