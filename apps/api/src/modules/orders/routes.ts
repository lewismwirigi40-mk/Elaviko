import type { FastifyInstance } from "fastify";
import { withStoreContext, serviceDb } from "@elaviko/db";
import {
  createOrderSchema,
  transitionOrderStateSchema,
  cancelOrderSchema,
} from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import {
  createOrder,
  transitionOrderState,
  listOrders,
  getOrder,
} from "./service.js";
import { getDailyLedger } from "./ledger.js";
import { AppError } from "../../plugins/error.js";

export default async function ordersRoutes(app: FastifyInstance) {
  app.get("/api/orders", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const result = await withStoreContext(ctx.storeId, (tx) =>
      listOrders(tx, ctx.storeId, {
        state: q.state as never,
        includeClosed: q.includeClosed === "true",
        search: q.search,
        page: q.page ? Number(q.page) : 1,
        pageSize: q.pageSize ? Number(q.pageSize) : 25,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/orders/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const order = await withStoreContext(ctx.storeId, (tx) =>
      getOrder(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true, order });
  });

  app.post("/api/orders", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createOrderSchema.parse(req.body);
    const order = await withStoreContext(ctx.storeId, (tx) =>
      createOrder(tx, ctx.storeId, ctx.vendorUserId, body),
    );
    return reply.status(201).send({ ok: true, order });
  });

  app.post("/api/orders/:id/transition", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = transitionOrderStateSchema.parse(req.body);
    const order = await withStoreContext(ctx.storeId, (tx) =>
      transitionOrderState(tx, ctx.storeId, id, body.to, {
        reason: body.reason,
        actorId: ctx.vendorUserId,
      }),
    );
    await serviceDb.auditLog.create({
      data: {
        storeId: ctx.storeId,
        actorId: ctx.vendorUserId,
        actorType: "vendor_user",
        action: "order.transition",
        entityType: "Order",
        entityId: id,
        after: { to: body.to, reason: body.reason ?? null },
      },
    });
    return reply.send({ ok: true, order });
  });

  app.post("/api/orders/:id/cancel", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = cancelOrderSchema.parse(req.body);
    const order = await withStoreContext(ctx.storeId, (tx) =>
      transitionOrderState(tx, ctx.storeId, id, "cancelled", {
        reason: body.reason,
        actorId: ctx.vendorUserId,
      }),
    );
    return reply.send({ ok: true, order });
  });

  app.get("/api/orders/ledger/daily", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { date?: string };
    const date = q.date ? new Date(q.date) : new Date();
    if (Number.isNaN(date.getTime())) {
      throw new AppError(400, "INVALID_DATE", "Use ISO date for ?date=");
    }
    const ledger = await withStoreContext(ctx.storeId, (tx) =>
      getDailyLedger(tx, ctx.storeId, date),
    );
    return reply.send({ ok: true, ledger });
  });
}