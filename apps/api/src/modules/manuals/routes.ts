import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { getAuthFromRequest } from "../auth/session.js";
import {
  listManualsForStore,
  getManualBySlug,
  recordManualDownload,
} from "./service.js";
import { renderManualBrandedHtml } from "./pdf.js";

export default async function manualsRoutes(app: FastifyInstance) {
  app.get("/api/manuals", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { locale?: string };
    const manuals = await withStoreContext(ctx.storeId, (tx) =>
      listManualsForStore(tx, ctx.storeId, { locale: q.locale }),
    );
    return reply.send({ ok: true, manuals });
  });

  app.get("/api/manuals/:slug", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { slug } = req.params as { slug: string };
    const manual = await withStoreContext(ctx.storeId, (tx) =>
      getManualBySlug(tx, ctx.storeId, slug),
    );
    return reply.send({ ok: true, manual });
  });

  app.post("/api/manuals/:slug/downloaded", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { slug } = req.params as { slug: string };
    await withStoreContext(ctx.storeId, (tx) =>
      recordManualDownload(tx, ctx.storeId, slug),
    );
    return reply.send({ ok: true });
  });

  app.get("/api/manuals/:slug/print", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { slug } = req.params as { slug: string };
    const result = await withStoreContext(ctx.storeId, (tx) =>
      renderManualBrandedHtml(tx, ctx.storeId, slug),
    );
    reply.header(
      "Content-Disposition",
      `inline; filename="${result.fileName}"`,
    );
    return reply.type("text/html; charset=utf-8").send(result.html);
  });
}