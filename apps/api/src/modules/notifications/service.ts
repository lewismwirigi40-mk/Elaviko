import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { pushNotificationEvent } from "./ws.js";
import { sendWebPushToStore } from "./push.js";

export interface CreateNotificationInput {
  storeId: string;
  userId?: string | null;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  webPush?: boolean;
}

export async function createNotification(input: CreateNotificationInput) {
  const notification = await serviceDb.notification.create({
    data: {
      storeId: input.storeId,
      userId: input.userId ?? null,
      type: input.type,
      title: input.title,
      body: input.body,
      data: input.data as object | undefined,
    },
  });

  pushNotificationEvent(input.storeId, {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    body: notification.body,
    data: notification.data,
    createdAt: notification.createdAt,
  });

  if (input.webPush !== false) {
    await sendWebPushToStore(input.storeId, {
      title: notification.title,
      body: notification.body,
      data: input.data,
    });
  }

  await serviceDb.notification.update({
    where: { id: notification.id },
    data: { pushedAt: new Date() },
  });

  return notification;
}

export async function listNotifications(
  tx: TenantDb,
  storeId: string,
  opts: { unreadOnly?: boolean; page?: number; pageSize?: number },
) {
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, opts.pageSize ?? 25));
  const where = {
    storeId,
    ...(opts.unreadOnly ? { readAt: null } : {}),
  };

  const [total, items] = await Promise.all([
    tx.notification.count({ where }),
    tx.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function markNotificationRead(
  tx: TenantDb,
  storeId: string,
  notificationId: string,
) {
  return tx.notification.updateMany({
    where: { id: notificationId, storeId, readAt: null },
    data: { readAt: new Date() },
  });
}

export async function markAllRead(tx: TenantDb, storeId: string) {
  return tx.notification.updateMany({
    where: { storeId, readAt: null },
    data: { readAt: new Date() },
  });
}
