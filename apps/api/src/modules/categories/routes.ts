import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { createCategorySchema } from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./service.js";

export default async function categoriesRoutes(app: FastifyInstance) {
  app.get("/api/categories", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const categories = await withStoreContext(ctx.storeId, (tx) =>
      listCategories(tx, ctx.storeId),
    );
    return reply.send({ ok: true, categories });
  });

  app.post("/api/categories", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createCategorySchema.parse(req.body);
    const category = await withStoreContext(ctx.storeId, (tx) =>
      createCategory(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, category });
  });

  app.patch("/api/categories/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = createCategorySchema.partial().parse(req.body);
    const category = await withStoreContext(ctx.storeId, (tx) =>
      updateCategory(tx, ctx.storeId, id, body),
    );
    return reply.send({ ok: true, category });
  });

  app.delete("/api/categories/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    await withStoreContext(ctx.storeId, (tx) =>
      deleteCategory(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true });
  });
}