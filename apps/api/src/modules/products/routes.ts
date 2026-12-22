import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { createProductSchema, stockAdjustSchema } from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "./service.js";
import { createVariant, updateVariant, deleteVariant, listVariants } from "./variants.js";
import { adjustStock, listStockLogs, listLowStock } from "./stock.js";

export default async function productsRoutes(app: FastifyInstance) {
  app.get("/api/products", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const result = await withStoreContext(ctx.storeId, (tx) =>
      listProducts(tx, ctx.storeId, {
        categoryId: q.categoryId,
        search: q.search,
        kind: q.kind,
        includeInactive: q.includeInactive === "true",
        page: q.page ? Number(q.page) : 1,
        pageSize: q.pageSize ? Number(q.pageSize) : 25,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/products/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const product = await withStoreContext(ctx.storeId, (tx) =>
      getProduct(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true, product });
  });

  app.post("/api/products", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createProductSchema.parse(req.body);
    const product = await withStoreContext(ctx.storeId, (tx) =>
      createProduct(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, product });
  });

  app.patch("/api/products/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = createProductSchema.partial().parse(req.body);
    const product = await withStoreContext(ctx.storeId, (tx) =>
      updateProduct(tx, ctx.storeId, id, body),
    );
    return reply.send({ ok: true, product });
  });

  app.delete("/api/products/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    await withStoreContext(ctx.storeId, (tx) =>
      deleteProduct(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true });
  });

  app.get("/api/products/:id/variants", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const variants = await withStoreContext(ctx.storeId, (tx) =>
      listVariants(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true, variants });
  });

  app.post("/api/products/:id/variants", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = req.body as {
      name: string;
      sku?: string;
      priceKes: number;
      costKes?: number;
      stockQty?: number;
      lowStockThreshold?: number;
      expiryDate?: string | null;
      isActive?: boolean;
    };
    const variant = await withStoreContext(ctx.storeId, (tx) =>
      createVariant(tx, ctx.storeId, id, body),
    );
    return reply.status(201).send({ ok: true, variant });
  });

  app.patch("/api/variants/:variantId", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { variantId } = req.params as { variantId: string };
    const variant = await withStoreContext(ctx.storeId, (tx) =>
      updateVariant(tx, ctx.storeId, variantId, req.body as never),
    );
    return reply.send({ ok: true, variant });
  });

  app.delete("/api/variants/:variantId", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { variantId } = req.params as { variantId: string };
    await withStoreContext(ctx.storeId, (tx) =>
      deleteVariant(tx, ctx.storeId, variantId),
    );
    return reply.send({ ok: true });
  });

  app.post("/api/stock/adjust", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = stockAdjustSchema.parse(req.body);
    const log = await withStoreContext(ctx.storeId, (tx) =>
      adjustStock(tx, ctx.storeId, ctx.vendorUserId, body),
    );
    return reply.status(201).send({ ok: true, log });
  });

  app.get("/api/stock/logs", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as { productId?: string; page?: string; pageSize?: string };
    const result = await withStoreContext(ctx.storeId, (tx) =>
      listStockLogs(tx, ctx.storeId, {
        productId: q.productId,
        page: q.page ? Number(q.page) : 1,
        pageSize: q.pageSize ? Number(q.pageSize) : 25,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/stock/low", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const low = await withStoreContext(ctx.storeId, (tx) =>
      listLowStock(tx, ctx.storeId),
    );
    return reply.send({ ok: true, low });
  });
}