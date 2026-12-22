import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { getAuthFromRequest } from "../auth/session.js";
import {
  listNotifications,
  markNotificationRead,
  markAllRead,
  createNotification,
} from "./service.js";
import {
  registerPushSubscription,
  unregisterPushSubscription,
} from "./push.js";

export default async function notificationsRoutes(app: FastifyInstance) {
  app.get("/api/notifications", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const result = await withStoreContext(ctx.storeId, (tx) =>
      listNotifications(tx, ctx.storeId, {
        unreadOnly: q.unreadOnly === "true",
        page: q.page ? Number(q.page) : 1,
        pageSize: q.pageSize ? Number(q.pageSize) : 25,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/notifications/test", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = (req.body as { title?: string; body?: string }) ?? {};
    const n = await createNotification({
      storeId: ctx.storeId,
      userId: ctx.vendorUserId,
      type: "system.test",
      title: body.title ?? "Test notification",
      body: body.body ?? "Real-time WebSocket + sound check",
    });
    return reply.status(201).send({ ok: true, notification: n });
  });

  app.post("/api/notifications/:id/read", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    await withStoreContext(ctx.storeId, (tx) =>
      markNotificationRead(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true });
  });

  app.post("/api/notifications/read-all", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    await withStoreContext(ctx.storeId, (tx) => markAllRead(tx, ctx.storeId));
    return reply.send({ ok: true });
  });

  app.post("/api/notifications/push/subscribe", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as {
      endpoint: string;
      keys?: { p256dh?: string; auth?: string };
      p256dh?: string;
      auth?: string;
    };
    const p256dh = body.keys?.p256dh ?? body.p256dh;
    const auth = body.keys?.auth ?? body.auth;
    if (!body.endpoint || !p256dh || !auth) {
      return reply.status(400).send({
        error: { code: "INVALID_SUBSCRIPTION", message: "endpoint, p256dh and auth are required" },
      });
    }
    const sub = await registerPushSubscription({
      storeId: ctx.storeId,
      userId: ctx.vendorUserId,
      endpoint: body.endpoint,
      p256dh,
      auth,
    });
    return reply.status(201).send({ ok: true, id: sub.id });
  });

  app.post("/api/notifications/push/unsubscribe", async (req, reply) => {
    const body = req.body as { endpoint?: string };
    if (body.endpoint) await unregisterPushSubscription(body.endpoint);
    return reply.send({ ok: true });
  });
}