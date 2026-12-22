import type { FastifyInstance } from "fastify";
import { getAuthFromRequest } from "../auth/session.js";
import { AppError } from "../../plugins/error.js";
import { getMyReferralDashboard, applyReferralAtSignup } from "./service.js";
import { evaluateReferralMilestones } from "./milestones.js";
import { reviewReferralFlag } from "./flags.js";

export default async function referralsRoutes(app: FastifyInstance) {
  app.get("/api/referrals/me", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const dashboard = await getMyReferralDashboard(ctx.storeId);
    return reply.send({ ok: true, ...dashboard });
  });

  app.post("/api/referrals/apply", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as { referralCode: string; signals?: Record<string, boolean> };
    if (!body.referralCode) {
      throw new AppError(400, "REFERRAL_CODE_REQUIRED", "Referral code is required");
    }
    const result = await applyReferralAtSignup({
      newStoreId: ctx.storeId,
      referralCode: body.referralCode,
      signals: body.signals ?? {},
    });
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/referrals/evaluate", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const result = await evaluateReferralMilestones(ctx.storeId);
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/referrals/flags/review", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    if (ctx.role !== "owner") {
      throw new AppError(403, "FORBIDDEN", "Owner role required");
    }
    const body = req.body as {
      flagId: string;
      decision: "approve" | "reject" | "dismiss";
      reason: string;
    };
    const updated = await reviewReferralFlag({
      flagId: body.flagId,
      decision: body.decision,
      reason: body.reason,
      actorId: ctx.vendorUserId,
    });
    return reply.send({ ok: true, flag: updated });
  });
}
