import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { getAuthFromRequest } from "../auth/session.js";
import { salesByPeriod } from "./sales.js";
import { topAndSlowItems } from "./items.js";
import { AppError } from "../../plugins/error.js";

function parseRange(q: Record<string, string | undefined>) {
  const to = q.to ? new Date(q.to) : new Date();
  const from = q.from ? new Date(q.from) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    throw new AppError(400, "INVALID_RANGE", "Use ISO dates for from/to");
  }
  return { from, to };
}

export default async function reportsRoutes(app: FastifyInstance) {
  app.get("/api/reports/sales", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const { from, to } = parseRange(q);
    const sales = await withStoreContext(ctx.storeId, (tx) =>
      salesByPeriod(tx, ctx.storeId, { from, to }),
    );
    return reply.send({ ok: true, sales });
  });

  app.get("/api/reports/items", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const { from, to } = parseRange(q);
    const limit = q.limit ? Math.min(50, Math.max(1, Number(q.limit))) : 10;
    const items = await withStoreContext(ctx.storeId, (tx) =>
      topAndSlowItems(tx, ctx.storeId, { from, to, limit }),
    );
    return reply.send({ ok: true, ...items });
  });

  app.get("/api/reports/summary", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const { from, to } = parseRange(q);

    const summary = await withStoreContext(ctx.storeId, async (tx) => {
      const [sales, items, memberCount, openDebts, productCount] = await Promise.all([
        salesByPeriod(tx, ctx.storeId, { from, to }),
        topAndSlowItems(tx, ctx.storeId, { from, to, limit: 5 }),
        tx.member.count({ where: { storeId: ctx.storeId, isActive: true } }),
        tx.debt.count({ where: { storeId: ctx.storeId, status: { in: ["open", "partial"] } } }),
        tx.product.count({ where: { storeId: ctx.storeId, isActive: true } }),
      ]);

      return {
        sales,
        items,
        counts: {
          members: memberCount,
          openDebts,
          activeProducts: productCount,
        },
      };
    });

    return reply.send({ ok: true, summary });
  });
}