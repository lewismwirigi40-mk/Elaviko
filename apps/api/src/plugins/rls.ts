import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import { withStoreContext } from "@elaviko/db";
import { AppError } from "./error.js";

/**
 * Helper decorator so route modules can call `app.withTenant(req, fn)`
 * to execute queries under strict Postgres RLS for the authenticated store.
 */
declare module "fastify" {
  interface FastifyInstance {
    withTenant: <T>(
      req: { auth?: { storeId: string } },
      fn: Parameters<typeof withStoreContext>[1],
    ) => Promise<T>;
  }
}

export default fp(async function rlsPlugin(app: FastifyInstance) {
  app.decorate("withTenant", async function withTenant(req, fn) {
    const storeId = req.auth?.storeId;
    if (!storeId) {
      throw new AppError(401, "UNAUTHENTICATED", "Tenant context required");
    }
    return withStoreContext(storeId, fn);
  });
});
