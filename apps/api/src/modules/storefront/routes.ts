import type { FastifyInstance } from "fastify";
import {
  storefrontCatalogQuerySchema,
  guestCheckoutSchema,
  orderTrackQuerySchema,
  directoryQuerySchema,
} from "@elaviko/shared";
import {
  getPublicStoreBySlug,
  listPublicProducts,
  getPublicProduct,
  listDirectory,
} from "./catalog.js";
import { guestCheckout, trackOrder } from "./checkout.js";
import { buildStoreManifest } from "./manifest.js";

export default async function storefrontRoutes(app: FastifyInstance) {
  app.get("/api/storefront/directory", async (req, reply) => {
    const query = directoryQuerySchema.parse(req.query);
    const result = await listDirectory(query);
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/storefront/:slug", async (req, reply) => {
    const { slug } = req.params as { slug: string };
    const storefront = await getPublicStoreBySlug(slug);
    return reply.send({ ok: true, storefront });
  });

  app.get("/api/storefront/:slug/products", async (req, reply) => {
    const { slug } = req.params as { slug: string };
    const query = storefrontCatalogQuerySchema.parse(req.query);
    const result = await listPublicProducts(slug, query);
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/storefront/:slug/products/:productSlug", async (req, reply) => {
    const { slug, productSlug } = req.params as { slug: string; productSlug: string };
    const result = await getPublicProduct(slug, productSlug);
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/storefront/:slug/checkout", async (req, reply) => {
    const { slug } = req.params as { slug: string };
    const body = guestCheckoutSchema.parse(req.body);
    const result = await guestCheckout(slug, body);
    return reply.status(201).send({ ok: true, ...result });
  });

  app.get("/api/storefront/:slug/track/:orderId", async (req, reply) => {
    const { slug, orderId } = req.params as { slug: string; orderId: string };
    const query = orderTrackQuerySchema.parse(req.query);
    const result = await trackOrder(slug, orderId, query.phone);
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/storefront/:slug/manifest", async (req, reply) => {
    const { slug } = req.params as { slug: string };
    const manifest = await buildStoreManifest(slug);
    return reply.type("application/manifest+json").send(manifest);
  });
}
