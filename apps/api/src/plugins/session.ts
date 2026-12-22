import fp from "fastify-plugin";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { getAuthFromRequest, type AuthContext } from "../modules/auth/session.js";

declare module "fastify" {
  interface FastifyRequest {
    auth?: AuthContext;
  }
}

export default fp(async function sessionPlugin(app: FastifyInstance) {
  app.decorateRequest("auth", undefined);

  app.addHook("preHandler", async (req: FastifyRequest) => {
    const publicPaths = [
      "/api/health",
      "/api/version",
      "/api/auth/register",
      "/api/auth/login",
      "/api/auth/logout",
      "/api/password-reset/",
      "/api/onboarding/survey",
      "/api/storefront/",
      "/api/company-store/",
      "/api/payments/mpesa/callback",
      "/api/admin/auth/",
      "/ws",
    ];
    if (publicPaths.some((p) => req.url.startsWith(p))) return;

    try {
      req.auth = await getAuthFromRequest(req);
    } catch {
      // Let route handlers decide if auth is optional or required
    }
  });
});
