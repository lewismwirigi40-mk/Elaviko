import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { getAuthFromRequest } from "../auth/session.js";
import { AppError } from "../../plugins/error.js";
import { listStaff, createStaff, updateStaff, deactivateStaff } from "./service.js";
import type { StaffRole } from "@elaviko/shared";

async function ownerOrManager(req: Parameters<typeof getAuthFromRequest>[0]) {
  const ctx = await getAuthFromRequest(req);
  if (ctx.role !== "owner" && ctx.role !== "manager") {
    throw new AppError(403, "FORBIDDEN", "Owner or manager role required");
  }
  return ctx;
}

export default async function staffRoutes(app: FastifyInstance) {
  app.get("/api/staff", async (req, reply) => {
    const ctx = await ownerOrManager(req);
    const staff = await withStoreContext(ctx.storeId, (tx) =>
      listStaff(tx, ctx.storeId),
    );
    return reply.send({ ok: true, staff });
  });

  app.post("/api/staff", async (req, reply) => {
    const ctx = await ownerOrManager(req);
    const body = req.body as {
      email: string;
      name: string;
      password: string;
      role: StaffRole;
      branchId?: string | null;
    };
    const staff = await withStoreContext(ctx.storeId, (tx) =>
      createStaff(tx, ctx.storeId, ctx.role as StaffRole, body),
    );
    return reply.status(201).send({ ok: true, staff });
  });

  app.patch("/api/staff/:id", async (req, reply) => {
    const ctx = await ownerOrManager(req);
    const { id } = req.params as { id: string };
    const body = req.body as Partial<{
      name: string;
      role: StaffRole;
      branchId: string | null;
      isActive: boolean;
    }>;
    const staff = await withStoreContext(ctx.storeId, (tx) =>
      updateStaff(tx, ctx.storeId, ctx.role as StaffRole, id, body),
    );
    return reply.send({ ok: true, staff });
  });

  app.delete("/api/staff/:id", async (req, reply) => {
    const ctx = await ownerOrManager(req);
    const { id } = req.params as { id: string };
    await withStoreContext(ctx.storeId, (tx) =>
      deactivateStaff(tx, ctx.storeId, ctx.role as StaffRole, id),
    );
    return reply.send({ ok: true });
  });
}