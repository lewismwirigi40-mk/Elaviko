import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import {
  createMemberSchema,
  updateMemberSchema,
  loyaltyPunchSchema,
  memberLookupSchema,
} from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import {
  listMembers,
  createMember,
  updateMember,
  lookupMemberByPhone,
  adjustLoyaltyPunches,
} from "./service.js";

export default async function membersRoutes(app: FastifyInstance) {
  app.get("/api/members", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const q = req.query as Record<string, string | undefined>;
    const result = await withStoreContext(ctx.storeId, (tx) =>
      listMembers(tx, ctx.storeId, {
        search: q.search,
        page: q.page ? Number(q.page) : 1,
        pageSize: q.pageSize ? Number(q.pageSize) : 25,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/members", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = createMemberSchema.parse(req.body);
    const member = await withStoreContext(ctx.storeId, (tx) =>
      createMember(tx, ctx.storeId, body),
    );
    return reply.status(201).send({ ok: true, member });
  });

  app.patch("/api/members/:id", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const { id } = req.params as { id: string };
    const body = updateMemberSchema.parse(req.body);
    const member = await withStoreContext(ctx.storeId, (tx) =>
      updateMember(tx, ctx.storeId, id, body),
    );
    return reply.send({ ok: true, member });
  });

  app.post("/api/members/lookup", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = memberLookupSchema.parse(req.body);
    const member = await withStoreContext(ctx.storeId, (tx) =>
      lookupMemberByPhone(tx, ctx.storeId, body.phone),
    );
    return reply.send({ ok: true, member });
  });

  app.post("/api/members/loyalty", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = loyaltyPunchSchema.parse(req.body);
    const member = await withStoreContext(ctx.storeId, (tx) =>
      adjustLoyaltyPunches(tx, ctx.storeId, body),
    );
    return reply.send({ ok: true, member });
  });
}