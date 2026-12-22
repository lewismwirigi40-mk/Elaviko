import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import {
  createBookingSchema,
  updateBookingStatusSchema,
  createTableSchema,
  createZoneSchema,
  queueTicketSchema,
  updateKitchenStageSchema,
  dailyCloseSchema,
} from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import {
  listBookings,
  createBooking,
  updateBookingStatus,
} from "./service.js";
import {
  listTables,
  createTable,
  deleteTable,
  listZones,
  createZone,
  deleteZone,
} from "./tables.js";
import {
  listQueue,
  createQueueTicket,
  updateQueueStatus,
} from "./queue.js";
import { getKitchenBoard, advanceKitchenOrder } from "./kitchen.js";
import {
  getDailyClosePreview,
  saveDailyClose,
} from "./service-daily-close.js";

export default async function bookingsRoutes(app: FastifyInstance) {
  // Bookings
  app.get("/api/bookings", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const result = await withStoreContext(ctx.storeId, (tx) =>
      listBookings(tx, ctx.storeId, {
        from: q.from,
        to: q.to,
        status: q.status,
        page: q.page ? Number(q.page) : 1,
        pageSize: q.pageSize ? Number(q.pageSize) : 25,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/bookings", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createBookingSchema.parse(req.body);
    const booking = await withStoreContext(ctx.storeId, (tx) =>
      createBooking(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, booking });
  });

  app.patch("/api/bookings/:id/status", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = updateBookingStatusSchema.parse(req.body);
    const booking = await withStoreContext(ctx.storeId, (tx) =>
      updateBookingStatus(tx, ctx.storeId, id, body.status, body.reason),
    );
    return reply.send({ ok: true, booking });
  });

  // Tables
  app.get("/api/tables", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const tables = await withStoreContext(ctx.storeId, (tx) =>
      listTables(tx, ctx.storeId),
    );
    return reply.send({ ok: true, tables });
  });

  app.post("/api/tables", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createTableSchema.parse(req.body);
    const table = await withStoreContext(ctx.storeId, (tx) =>
      createTable(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, table });
  });

  app.delete("/api/tables/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    await withStoreContext(ctx.storeId, (tx) => deleteTable(tx, ctx.storeId, id));
    return reply.send({ ok: true });
  });

  // Zones
  app.get("/api/zones", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const zones = await withStoreContext(ctx.storeId, (tx) =>
      listZones(tx, ctx.storeId),
    );
    return reply.send({ ok: true, zones });
  });

  app.post("/api/zones", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createZoneSchema.parse(req.body);
    const zone = await withStoreContext(ctx.storeId, (tx) =>
      createZone(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, zone });
  });

  app.delete("/api/zones/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    await withStoreContext(ctx.storeId, (tx) => deleteZone(tx, ctx.storeId, id));
    return reply.send({ ok: true });
  });

  // Queue
  app.get("/api/queue", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const tickets = await withStoreContext(ctx.storeId, (tx) =>
      listQueue(tx, ctx.storeId),
    );
    return reply.send({ ok: true, tickets });
  });

  app.post("/api/queue", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = queueTicketSchema.parse(req.body);
    const ticket = await withStoreContext(ctx.storeId, (tx) =>
      createQueueTicket(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, ticket });
  });

  app.patch("/api/queue/:id/status", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = req.body as { status: "waiting" | "called" | "in_service" | "completed" | "cancelled" };
    const ticket = await withStoreContext(ctx.storeId, (tx) =>
      updateQueueStatus(tx, ctx.storeId, id, body.status),
    );
    return reply.send({ ok: true, ticket });
  });

  // Kitchen
  app.get("/api/kitchen/board", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const board = await withStoreContext(ctx.storeId, (tx) =>
      getKitchenBoard(tx, ctx.storeId),
    );
    return reply.send({ ok: true, board });
  });

  app.post("/api/kitchen/advance", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = updateKitchenStageSchema.parse(req.body);
    const order = await withStoreContext(ctx.storeId, (tx) =>
      advanceKitchenOrder(tx, ctx.storeId, body.orderId, body.stage),
    );
    return reply.send({ ok: true, order });
  });

  // Daily close
  app.get("/api/daily-close/preview", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { businessDate?: string };
    const preview = await withStoreContext(ctx.storeId, (tx) =>
      getDailyClosePreview(tx, ctx.storeId, q.businessDate),
    );
    return reply.send({ ok: true, preview });
  });

  app.post("/api/daily-close", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = dailyCloseSchema.parse(req.body);
    const close = await withStoreContext(ctx.storeId, (tx) =>
      saveDailyClose(tx, ctx.storeId, ctx.vendorUserId, body),
    );
    return reply.status(201).send({ ok: true, dailyClose: close });
  });
}