import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { getAuthFromRequest } from "../auth/session.js";
import { AppError } from "../../plugins/error.js";
import {
  listBranches,
  createBranch,
  updateBranch,
  deleteBranch,
} from "./service.js";

async function requireOwner(req: Parameters<typeof getAuthFromRequest>[0]) {
  const ctx = await getAuthFromRequest(req);
  if (ctx.role !== "owner") {
    throw new AppError(403, "FORBIDDEN", "Owner role required");
  }
  return ctx;
}

export default async function branchesRoutes(app: FastifyInstance) {
  app.get("/api/branches", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const branches = await withStoreContext(ctx.storeId, (tx) =>
      listBranches(tx, ctx.storeId),
    );
    return reply.send({ ok: true, branches });
  });

  app.post("/api/branches", async (req, reply) => {
    const ctx = await requireOwner(req);
    const body = req.body as { name: string; locationText?: string; phone?: string };
    if (!body.name || body.name.trim().length < 2) {
      throw new AppError(400, "INVALID_BRANCH_NAME", "Branch name is required");
    }
    const branch = await withStoreContext(ctx.storeId, (tx) =>
      createBranch(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, branch });
  });

  app.patch("/api/branches/:id", async (req, reply) => {
    const ctx = await requireOwner(req);
    const { id } = req.params as { id: string };
    const branch = await withStoreContext(ctx.storeId, (tx) =>
      updateBranch(tx, ctx.storeId, id, req.body as never),
    );
    return reply.send({ ok: true, branch });
  });

  app.delete("/api/branches/:id", async (req, reply) => {
    const ctx = await requireOwner(req);
    const { id } = req.params as { id: string };
    await withStoreContext(ctx.storeId, (tx) =>
      deleteBranch(tx, ctx.storeId, id),
    );
    return reply.send({ ok: true });
  });
}