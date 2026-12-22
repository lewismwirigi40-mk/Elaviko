import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { getAuthFromRequest } from "../auth/session.js";
import {
  getStoreFull,
  updateStoreName,
  saveBranding,
  saveContact,
  saveHours,
  saveSocials,
  saveManualPayment,
  saveDarajaConfig,
  saveStoreProfile,
} from "./service.js";
import { AppError } from "../../plugins/error.js";

async function requireOwner(req: Parameters<typeof getAuthFromRequest>[0]) {
  const ctx = await getAuthFromRequest(req);
  if (ctx.role !== "owner") {
    throw new AppError(403, "FORBIDDEN", "Only the store owner can change settings");
  }
  return ctx;
}

export default async function storesRoutes(app: FastifyInstance) {
  app.get("/api/stores/me", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const result = await withStoreContext(ctx.storeId, (tx) =>
      getStoreFull(tx, ctx.storeId),
    );
    return reply.send({ ok: true, ...result });
  });

  app.patch("/api/stores/me/name", async (req, reply) => {
    const ctx = await requireOwner(req);
    const body = req.body as { name?: string };
    if (!body.name || body.name.trim().length < 2) {
      throw new AppError(400, "INVALID_NAME", "Store name is required");
    }
    const updated = await withStoreContext(ctx.storeId, (tx) =>
      updateStoreName(tx, ctx.storeId, body.name!, ctx.vendorUserId),
    );
    return reply.send({ ok: true, store: { id: updated.id, name: updated.name } });
  });

  app.put("/api/stores/me/branding", async (req, reply) => {
    const ctx = await requireOwner(req);
    const branding = await withStoreContext(ctx.storeId, (tx) =>
      saveBranding(tx, ctx.storeId, req.body, ctx.vendorUserId),
    );
    return reply.send({ ok: true, branding });
  });

  app.put("/api/stores/me/contact", async (req, reply) => {
    const ctx = await requireOwner(req);
    const contact = await withStoreContext(ctx.storeId, (tx) =>
      saveContact(tx, ctx.storeId, req.body, ctx.vendorUserId),
    );
    return reply.send({ ok: true, contact });
  });

  app.put("/api/stores/me/hours", async (req, reply) => {
    const ctx = await requireOwner(req);
    const hours = await withStoreContext(ctx.storeId, (tx) =>
      saveHours(tx, ctx.storeId, req.body, ctx.vendorUserId),
    );
    return reply.send({ ok: true, hours });
  });

  app.put("/api/stores/me/socials", async (req, reply) => {
    const ctx = await requireOwner(req);
    const socials = await withStoreContext(ctx.storeId, (tx) =>
      saveSocials(tx, ctx.storeId, req.body, ctx.vendorUserId),
    );
    return reply.send({ ok: true, socials });
  });

  app.put("/api/stores/me/manual-payments", async (req, reply) => {
    const ctx = await requireOwner(req);
    const manual = await withStoreContext(ctx.storeId, (tx) =>
      saveManualPayment(tx, ctx.storeId, req.body, ctx.vendorUserId),
    );
    return reply.send({ ok: true, manualPayment: manual });
  });

  app.put("/api/stores/me/daraja", async (req, reply) => {
    const ctx = await requireOwner(req);
    const daraja = await withStoreContext(ctx.storeId, (tx) =>
      saveDarajaConfig(tx, ctx.storeId, req.body, ctx.vendorUserId),
    );
    return reply.send({
      ok: true,
      daraja: {
        enabled: daraja.enabled,
        environment: daraja.environment,
        shortcode: daraja.shortcode,
      },
    });
  });

  app.patch("/api/stores/me/profile", async (req, reply) => {
    const ctx = await requireOwner(req);
    const store = await withStoreContext(ctx.storeId, (tx) =>
      saveStoreProfile(tx, ctx.storeId, req.body, ctx.vendorUserId),
    );
    return reply.send({
      ok: true,
      store: {
        id: store.id,
        name: store.name,
        locationText: store.locationText,
        billingPhone: store.billingPhone,
      },
    });
  });
}