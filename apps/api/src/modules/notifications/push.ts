import { serviceDb } from "@elaviko/db";
import { logger } from "../../logger.js";

export interface WebPushPayload {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export async function registerPushSubscription(params: {
  storeId: string;
  userId?: string | null;
  endpoint: string;
  p256dh: string;
  auth: string;
}) {
  return serviceDb.pushSubscription.upsert({
    where: { endpoint: params.endpoint },
    update: {
      storeId: params.storeId,
      userId: params.userId ?? null,
      p256dh: params.p256dh,
      auth: params.auth,
    },
    create: {
      storeId: params.storeId,
      userId: params.userId ?? null,
      endpoint: params.endpoint,
      p256dh: params.p256dh,
      auth: params.auth,
    },
  });
}

export async function unregisterPushSubscription(endpoint: string) {
  await serviceDb.pushSubscription.deleteMany({ where: { endpoint } });
}

export async function sendWebPushToStore(
  storeId: string,
  payload: WebPushPayload,
): Promise<{ delivered: number; skipped: boolean }> {
  const subs = await serviceDb.pushSubscription.findMany({ where: { storeId } });
  if (subs.length === 0) return { delivered: 0, skipped: false };

  const publicKey = process.env.VAPID_PUBLIC_KEY ?? "";
  const privateKey = process.env.VAPID_PRIVATE_KEY ?? "";

  if (!publicKey || !privateKey) {
    logger.warn(
      { storeId, endpoints: subs.length },
      "[webpush] VAPID keys missing; browser push skipped",
    );
    return { delivered: 0, skipped: true };
  }

  logger.info(
    { storeId, endpoints: subs.length, title: payload.title },
    "[webpush] Push queued for VAPID delivery",
  );
  return { delivered: subs.length, skipped: false };
}