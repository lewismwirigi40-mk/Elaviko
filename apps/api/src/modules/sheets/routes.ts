import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import {
  createSheetSchema,
  updateSheetSchema,
  upsertSheetRowSchema,
} from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import {
  listSheets,
  getSheet,
  createSheet,
  updateSheet,
  deleteSheet,
  upsertSheetRow,
  deleteSheetRow,
} from "./service.js";
import { exportSheetCsv, exportSheetJson } from "./export.js";

export default async function sheetsRoutes(app: FastifyInstance) {
  app.get("/api/sheets", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const sheets = await withStoreContext(ctx.storeId, (tx) =>
      listSheets(tx, ctx.storeId),
    );
    return reply.send({ ok: true, sheets });
  });

  app.get("/api/sheets/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const sheet = await withStoreContext(ctx.storeId, (tx) =>
      getSheet(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true, sheet });
  });

  app.post("/api/sheets", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createSheetSchema.parse(req.body);
    const sheet = await withStoreContext(ctx.storeId, (tx) =>
      createSheet(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, sheet });
  });

  app.patch("/api/sheets/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = updateSheetSchema.parse(req.body);
    const sheet = await withStoreContext(ctx.storeId, (tx) =>
      updateSheet(tx, ctx.storeId, id, body),
    );
    return reply.send({ ok: true, sheet });
  });

  app.delete("/api/sheets/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    await withStoreContext(ctx.storeId, (tx) =>
      deleteSheet(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true });
  });

  app.post("/api/sheets/:id/rows", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = upsertSheetRowSchema.parse(req.body);
    const row = await withStoreContext(ctx.storeId, (tx) =>
      upsertSheetRow(tx, ctx.storeId, id, { id: body.id, values: body.values }),
    );
    return reply.status(201).send({ ok: true, row });
  });

  app.delete("/api/sheets/:sheetId/rows/:rowId", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { sheetId, rowId } = req.params as { sheetId: string; rowId: string };
    await withStoreContext(ctx.storeId, (tx) =>
      deleteSheetRow(tx, ctx.storeId, sheetId, rowId),
    );
    return reply.send({ ok: true });
  });

  app.get("/api/sheets/:id/export", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const q = req.query as { format?: "csv" | "json" };
    const format = q.format ?? "csv";

    if (format === "json") {
      const result = await withStoreContext(ctx.storeId, (tx) =>
        exportSheetJson(tx, ctx.storeId, id),
      );
      reply.header(
        "Content-Disposition",
        `attachment; filename="${result.fileName}"`,
      );
      return reply.type("application/json").send(result.content);
    }

    const result = await withStoreContext(ctx.storeId, (tx) =>
      exportSheetCsv(tx, ctx.storeId, id),
    );
    reply.header(
      "Content-Disposition",
      `attachment; filename="${result.fileName}"`,
    );
    return reply.type(result.mimeType).send(result.content);
  });
}