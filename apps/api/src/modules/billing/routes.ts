import type { FastifyInstance } from "fastify";
import { getAuthFromRequest } from "../auth/session.js";
import { AppError } from "../../plugins/error.js";
import {
  listPublicPlans,
  computePlanAmount,
  activateStorePlan,
  chooseFreePlan,
} from "./plans.js";
import { getStoreBillingState } from "./grace.js";
import { initiatePlatformSubscriptionStk } from "./platform-stk.js";
import { isPortalLocked } from "./lock.js";
import type { TierSlug } from "@elaviko/shared";

export default async function billingRoutes(app: FastifyInstance) {
  app.get("/api/billing/plans", async (_req, reply) => {
    const plans = await listPublicPlans();
    return reply.send({ ok: true, plans });
  });

  app.get("/api/billing/state", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const state = await getStoreBillingState(ctx.storeId);
    const locked = await isPortalLocked(ctx.storeId);
    return reply.send({ ok: true, state, portalLocked: locked });
  });

  app.post("/api/billing/choose-free", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    if (ctx.role !== "owner") {
      throw new AppError(403, "FORBIDDEN", "Owner role required");
    }
    const result = await chooseFreePlan(ctx.storeId);
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/billing/subscribe", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    if (ctx.role !== "owner") {
      throw new AppError(403, "FORBIDDEN", "Owner role required");
    }

    const body = req.body as {
      tierSlug: TierSlug;
      billingCycle: "monthly" | "annual" | "lifetime";
      method: "stk" | "manual";
      phone?: string;
    };

    const amountKes = await computePlanAmount(body.tierSlug, body.billingCycle);

    if (body.method === "stk") {
      if (!body.phone) {
        throw new AppError(400, "PHONE_REQUIRED", "M-Pesa phone number is required");
      }
      const stk = await initiatePlatformSubscriptionStk({
        storeId: ctx.storeId,
        phone: body.phone,
        tierSlug: body.tierSlug,
        billingCycle: body.billingCycle,
        amountKes,
      });
      return reply.status(201).send({ ok: true, ...stk });
    }

    // Manual platform billing confirmation (admin confirms later)
    await activateStorePlan({
      storeId: ctx.storeId,
      tierSlug: body.tierSlug,
      cycle: body.billingCycle,
      amountKes,
      paymentId: null,
    });
    return reply.send({
      ok: true,
      activated: true,
      tierSlug: body.tierSlug,
      amountKes,
    });
  });
}
