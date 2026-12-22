import { serviceDb } from "@elaviko/db";
import { GRACE_WARNING_DAYS, daysRemaining } from "@elaviko/shared";
import { createNotification } from "../modules/notifications/service.js";
import { graceWarningTemplate, sendMail, isLiveMailMode } from "@elaviko/mail";
import { config } from "../config.js";
import { logger } from "../logger.js";

export async function runGraceWarningJob(): Promise<{ sent: number }> {
  const stores = await serviceDb.store.findMany({
    where: {
      isCompanyStore: false,
      tierSlug: { notIn: ["free", "lifetime"] },
      lockedAt: null,
    },
    include: {
      users: { where: { role: "owner" }, select: { id: true, email: true, name: true } },
    },
  });

  let sent = 0;

  for (const store of stores) {
    const daysLeft = daysRemaining(store.graceEndsAt);
    if (!GRACE_WARNING_DAYS.includes(daysLeft as 5 | 2)) continue;

    const owner = store.users[0];
    if (!owner) continue;

    const already = await serviceDb.auditLog.findFirst({
      where: {
        storeId: store.id,
        action: "job.grace_warning.sent",
        after: { path: ["daysLeft"], equals: daysLeft },
      },
    });
    if (already) continue;

    await createNotification({
      storeId: store.id,
      userId: owner.id,
      type: "billing.grace_warning",
      title: `${daysLeft} day(s) left on your Premium trial`,
      body: "Choose Free, Basic, Premium, or Lifetime to keep your store active without interruption.",
      data: { daysLeft },
    });

    const tpl = graceWarningTemplate({
      name: owner.name,
      storeName: store.name,
      daysLeft,
      pricingUrl: `${config.WEB_URL}/pricing`,
      isFinal: daysLeft <= 2,
      isTestMode: !isLiveMailMode(),
    });

    sendMail({
      to: owner.email,
      subject: tpl.subject,
      html: tpl.html,
      text: tpl.text,
    }).catch((err) => logger.warn({ err, storeId: store.id }, "[grace-warning] email failed"));

    await serviceDb.auditLog.create({
      data: {
        storeId: store.id,
        actorType: "system",
        action: "job.grace_warning.sent",
        entityType: "Store",
        entityId: store.id,
        after: { daysLeft },
      },
    });

    sent++;
  }

  return { sent };
}
