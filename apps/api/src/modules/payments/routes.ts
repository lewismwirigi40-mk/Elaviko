import type { FastifyInstance } from "fastify";
import { withStoreContext, serviceDb } from "@elaviko/db";
import { initiateStkSchema, manualPaymentProofSchema } from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import { recordManualPayment } from "./manual.js";
import { initiateOrderStk } from "./stk.js";
import { handleStkCallback } from "./callback.js";
import { AppError } from "../../plugins/error.js";

export default async function paymentsRoutes(app: FastifyInstance) {
  app.get("/api/payments", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { orderId?: string; page?: string; pageSize?: string };
    const page = Math.max(1, Number(q.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(q.pageSize ?? 25)));

    const result = await withStoreContext(ctx.storeId, async (tx) => {
      const where = {
        storeId: ctx.storeId,
        ...(q.orderId ? { orderId: q.orderId } : {}),
      };
      const [total, items] = await Promise.all([
        tx.payment.count({ where }),
        tx.payment.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
      ]);
      return { items, page, pageSize, total };
    });

    return reply.send({ ok: true, ...result });
  });

  app.post("/api/payments/manual", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = manualPaymentProofSchema.parse(req.body);
    const payment = await withStoreContext(ctx.storeId, (tx) =>
      recordManualPayment(tx, ctx.storeId, ctx.vendorUserId, {
        orderId: body.orderId,
        amountKes: body.amountKes,
        method: body.method,
        reference: body.reference,
        note: body.note,
      }),
    );
    return reply.status(201).send({ ok: true, payment });
  });

  app.post("/api/payments/stk", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = initiateStkSchema.parse(req.body);
    const result = await withStoreContext(ctx.storeId, (tx) =>
      initiateOrderStk(tx, ctx.storeId, {
        orderId: body.orderId ?? undefined,
        phone: body.phone,
        amountKes: body.amountKes,
        accountReference: body.accountReference,
        description: body.description,
        purpose: body.purpose,
      }),
    );
    return reply.status(201).send({ ok: true, ...result });
  });

  // Daraja callback endpoint (no auth, called by Safaricom)
  app.post("/api/payments/mpesa/callback", async (req, reply) => {
    const result = await handleStkCallback(req.body);
    return reply.send(result);
  });

  // Admin-only: list unconfirmed STK payments for manual reconciliation
  app.get("/api/payments/stk/pending", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    if (ctx.role !== "owner" && ctx.role !== "manager" && ctx.role !== "accountant") {
      throw new AppError(403, "FORBIDDEN", "Insufficient permissions");
    }
    const pending = await withStoreContext(ctx.storeId, (tx) =>
      tx.payment.findMany({
        where: { storeId: ctx.storeId, method: "stk", status: "pending" },
        orderBy: { createdAt: "desc" },
      }),
    );
    return reply.send({ ok: true, pending });
  });
}