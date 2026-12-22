import type { FastifyInstance } from "fastify";
import { withStoreContext, serviceDb } from "@elaviko/db";
import { getAuthFromRequest } from "../auth/session.js";
import type { TierSlug } from "@elaviko/shared";
import {
  salonCalendarView,
  assignProvider,
  requestDeposit,
  getSalonStats,
} from "./salon.js";
import {
  createHotelTableQr,
  createHotelZone,
  getHotelReport,
} from "./hotel.js";
import {
  createVariantForCosmetics,
  getExpiryRisk,
  getDeadStock,
} from "./cosmetics.js";
import {
  retailStockValue,
  stockTake,
  bulkPricing,
  createBranchTransfer,
  listSuppliers,
  createSupplier,
} from "./retail.js";

async function getTierForStore(storeId: string): Promise<TierSlug> {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: { tierSlug: true },
  });
  return (store?.tierSlug ?? "free") as TierSlug;
}

export default async function businessTypesRoutes(app: FastifyInstance) {
  // Salon
  app.get("/api/types/salon/calendar", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { from?: string; to?: string; providerStaffId?: string };
    const tier = await getTierForStore(ctx.storeId);
    const from = q.from ?? new Date().toISOString();
    const to =
      q.to ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const result = await withStoreContext(ctx.storeId, (tx) =>
      salonCalendarView(tx, ctx.storeId, tier, {
        from,
        to,
        providerStaffId: q.providerStaffId,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/types/salon/bookings/:id/provider", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = req.body as { providerStaffId: string };
    const tier = await getTierForStore(ctx.storeId);
    const booking = await withStoreContext(ctx.storeId, (tx) =>
      assignProvider(tx, ctx.storeId, tier, id, body.providerStaffId),
    );
    return reply.send({ ok: true, booking });
  });

  app.post("/api/types/salon/bookings/:id/deposit", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = req.body as { depositKes: number };
    const tier = await getTierForStore(ctx.storeId);
    const booking = await withStoreContext(ctx.storeId, (tx) =>
      requestDeposit(tx, ctx.storeId, tier, id, body.depositKes),
    );
    return reply.send({ ok: true, booking });
  });

  app.get("/api/types/salon/stats", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { from?: string; to?: string };
    const from = q.from ? new Date(q.from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = q.to ? new Date(q.to) : new Date();
    const stats = await withStoreContext(ctx.storeId, (tx) =>
      getSalonStats(tx, ctx.storeId, from, to),
    );
    return reply.send({ ok: true, stats });
  });

  // Hotel
  app.post("/api/types/hotel/table-qr", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as { label: string };
    const tier = await getTierForStore(ctx.storeId);
    const table = await withStoreContext(ctx.storeId, (tx) =>
      createHotelTableQr(tx, ctx.storeId, tier, body.label),
    );
    return reply.status(201).send({
      ok: true,
      table,
      qrUrl: `${process.env.WEB_URL ?? "http://localhost:3688"}/s/${
        (await serviceDb.store.findUnique({ where: { id: ctx.storeId }, select: { slug: true } }))?.slug
      }?table=${encodeURIComponent(body.label)}`,
    });
  });

  app.post("/api/types/hotel/zones", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as { name: string; deliveryFeeKes?: number };
    const tier = await getTierForStore(ctx.storeId);
    const zone = await withStoreContext(ctx.storeId, (tx) =>
      createHotelZone(tx, ctx.storeId, tier, body),
    );
    return reply.status(201).send({ ok: true, zone });
  });

  app.get("/api/types/hotel/report", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { from?: string; to?: string };
    const from = q.from ? new Date(q.from) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const to = q.to ? new Date(q.to) : new Date();
    const report = await withStoreContext(ctx.storeId, (tx) =>
      getHotelReport(tx, ctx.storeId, from, to),
    );
    return reply.send({ ok: true, report });
  });

  // Cosmetics
  app.post("/api/types/cosmetics/products/:productId/variants", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { productId } = req.params as { productId: string };
    const body = req.body as {
      name: string;
      priceKes: number;
      stockQty: number;
      expiryDate?: string | null;
    };
    const tier = await getTierForStore(ctx.storeId);
    const variant = await withStoreContext(ctx.storeId, (tx) =>
      createVariantForCosmetics(tx, ctx.storeId, tier, productId, body),
    );
    return reply.status(201).send({ ok: true, variant });
  });

  app.get("/api/types/cosmetics/expiry-risk", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const tier = await getTierForStore(ctx.storeId);
    const items = await withStoreContext(ctx.storeId, (tx) =>
      getExpiryRisk(tx, ctx.storeId, tier),
    );
    return reply.send({ ok: true, items });
  });

  app.get("/api/types/cosmetics/dead-stock", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { days?: string };
    const days = q.days ? Number(q.days) : 60;
    const items = await withStoreContext(ctx.storeId, (tx) =>
      getDeadStock(tx, ctx.storeId, days),
    );
    return reply.send({ ok: true, items });
  });

  // Retail
  app.get("/api/types/retail/stock-value", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const value = await withStoreContext(ctx.storeId, (tx) =>
      retailStockValue(tx, ctx.storeId),
    );
    return reply.send({ ok: true, value });
  });

  app.post("/api/types/retail/stock-take", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as { productId: string; countedQty: number; reason?: string };
    const result = await withStoreContext(ctx.storeId, (tx) =>
      stockTake(tx, ctx.storeId, ctx.vendorUserId, body),
    );
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/types/retail/bulk-pricing", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as {
      productIds: string[];
      mode: "set" | "increase_percent" | "decrease_percent";
      value: number;
    };
    const tier = await getTierForStore(ctx.storeId);
    const result = await withStoreContext(ctx.storeId, (tx) =>
      bulkPricing(tx, ctx.storeId, tier, body),
    );
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/types/retail/branch-transfers", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as {
      fromBranchId: string;
      toBranchId: string;
      productId: string;
      variantId?: string | null;
      quantity: number;
      note?: string;
    };
    const tier = await getTierForStore(ctx.storeId);
    const transfer = await withStoreContext(ctx.storeId, (tx) =>
      createBranchTransfer(tx, ctx.storeId, tier, ctx.vendorUserId, body),
    );
    return reply.status(201).send({ ok: true, transfer });
  });

  app.get("/api/types/retail/suppliers", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const suppliers = await withStoreContext(ctx.storeId, (tx) =>
      listSuppliers(tx, ctx.storeId),
    );
    return reply.send({ ok: true, suppliers });
  });

  app.post("/api/types/retail/suppliers", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as { name: string; phone?: string; email?: string; note?: string };
    const supplier = await withStoreContext(ctx.storeId, (tx) =>
      createSupplier(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, supplier });
  });
}
