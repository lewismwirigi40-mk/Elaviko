import { serviceDb } from "@elaviko/db";
import { adminBroadcastSchema } from "@elaviko/shared";
import { createNotification } from "../notifications/service.js";
import { sendMail, broadcastTemplate, isLiveMailMode } from "@elaviko/mail";
import { logger } from "../../logger.js";

export async function listAdminBroadcasts() {
  return serviceDb.broadcast.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function sendAdminBroadcast(input: unknown, actorId: string) {
  const body = adminBroadcastSchema.parse(input);

  const broadcast = await serviceDb.broadcast.create({
    data: {
      title: body.title,
      body: body.body,
      ctaLabel: body.ctaLabel,
      ctaUrl: body.ctaUrl,
      audienceTier: body.audienceTier ?? null,
      audienceBusinessType: body.audienceBusinessType ?? null,
      sendEmail: body.sendEmail,
      sendInApp: body.sendInApp,
    },
  });

  const stores = await serviceDb.store.findMany({
    where: {
      isCompanyStore: false,
      ...(body.audienceTier ? { tierSlug: body.audienceTier as never } : {}),
      ...(body.audienceBusinessType
        ? { businessType: body.audienceBusinessType as never }
        : {}),
    },
    include: {
      users: { where: { role: "owner" }, select: { id: true, email: true, name: true } },
    },
  });

  let inAppCount = 0;
  let emailCount = 0;

  for (const store of stores) {
    if (body.sendInApp) {
      await createNotification({
        storeId: store.id,
        userId: store.users[0]?.id ?? null,
        type: "broadcast",
        title: body.title,
        body: body.body,
        data: { ctaLabel: body.ctaLabel, ctaUrl: body.ctaUrl },
      });
      inAppCount++;
    }

    if (body.sendEmail && store.users[0]?.email) {
      const tpl = broadcastTemplate({
        name: store.users[0].name,
        title: body.title,
        body: body.body,
        ctaLabel: body.ctaLabel,
        ctaUrl: body.ctaUrl,
        isTestMode: !isLiveMailMode(),
      });
      try {
        await sendMail({
          to: store.users[0].email,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
        emailCount++;
      } catch (err) {
        logger.warn({ err, storeId: store.id }, "[broadcast] Email failed");
      }
    }
  }

  await serviceDb.broadcast.update({
    where: { id: broadcast.id },
    data: { sentAt: new Date() },
  });

  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });
  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorId,
        actorType: "admin",
        action: "admin.broadcast.send",
        entityType: "Broadcast",
        entityId: broadcast.id,
        after: {
          title: body.title,
          inAppCount,
          emailCount,
          audienceTier: body.audienceTier ?? "all",
        },
      },
    });
  }

  return { broadcast, inAppCount, emailCount };
}
