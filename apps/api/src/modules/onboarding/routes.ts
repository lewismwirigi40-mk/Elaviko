import type { FastifyInstance } from "fastify";
import { getAuthFromRequest } from "../auth/session.js";
import { getActiveSurvey, applySurveyToStore } from "./service.js";
import { AppError } from "../../plugins/error.js";

export default async function onboardingRoutes(app: FastifyInstance) {
  app.get("/api/onboarding/survey", async (_req, reply) => {
    const survey = await getActiveSurvey();
    return reply.send({ ok: true, survey });
  });

  app.post("/api/onboarding/submit", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = req.body as { surveyId?: string; answers?: Record<string, unknown> };
    if (!body.surveyId || !body.answers || typeof body.answers !== "object") {
      throw new AppError(400, "INVALID_SUBMISSION", "surveyId and answers are required");
    }
    const result = await applySurveyToStore(ctx.storeId, body.surveyId, body.answers);
    return reply.send({ ok: true, ...result });
  });
}