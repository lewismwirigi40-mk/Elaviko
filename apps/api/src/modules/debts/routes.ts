import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { createDebtSchema, clearDebtSchema } from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import { listDebts, createDebt, clearDebt } from "./service.js";

export default async function debtsRoutes(app: FastifyInstance) {
  app.get("/api/debts", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const result = await withStoreContext(ctx.storeId, (tx) =>
      listDebts(tx, ctx.storeId, {
        status: q.status as never,
        search: q.search,
        page: q.page ? Number(q.page) : 1,
        pageSize: q.pageSize ? Number(q.pageSize) : 25,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/debts", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createDebtSchema.parse(req.body);
    const debt = await withStoreContext(ctx.storeId, (tx) =>
      createDebt(tx, ctx.storeId, ctx.vendorUserId, body),
    );
    return reply.status(201).send({ ok: true, debt });
  });

  app.post("/api/debts/:id/clear", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = clearDebtSchema.parse(req.body);
    const result = await withStoreContext(ctx.storeId, (tx) =>
      clearDebt(tx, ctx.storeId, ctx.vendorUserId, id, body),
    );
    return reply.send({ ok: true, ...result });
  });
}