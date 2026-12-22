import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { aiAskSchema } from "@elaviko/shared";
import { getAuthFromRequest } from "../auth/session.js";
import { askAi } from "./service.js";

export default async function aiRoutes(app: FastifyInstance) {
  app.post("/api/ai/ask", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = aiAskSchema.parse(req.body);
    const result = await withStoreContext(ctx.storeId, (tx) =>
      askAi(tx, ctx.storeId, {
        question: body.question,
        locale: body.locale,
        surface: body.surface,
      }),
    );
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/ai/history", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const history = await withStoreContext(ctx.storeId, (tx) =>
      tx.aiConversation.findMany({
        where: { storeId: ctx.storeId },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    );
    return reply.send({ ok: true, history });
  });
}
