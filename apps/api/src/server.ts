import Fastify from "fastify";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { resolve } from "node:path";
import { config } from "./config.js";
import { logger } from "./logger.js";
import errorPlugin from "./plugins/error.js";
import rateLimitPlugin from "./plugins/rate-limit.js";
import wsPlugin from "./plugins/ws.js";
import totpPlugin from "./plugins/totp.js";
import sessionPlugin from "./plugins/session.js";
import rlsPlugin from "./plugins/rls.js";
import authRoutes from "./modules/auth/routes.js";
import passwordResetRoutes from "./modules/password-reset/routes.js";
import storesRoutes from "./modules/stores/routes.js";
import onboardingRoutes from "./modules/onboarding/routes.js";
import categoriesRoutes from "./modules/categories/routes.js";
import productsRoutes from "./modules/products/routes.js";
import productUploadRoutes from "./modules/products/upload.js";
import ordersRoutes from "./modules/orders/routes.js";
import paymentsRoutes from "./modules/payments/routes.js";
import bookingsRoutes from "./modules/bookings/routes.js";
import membersRoutes from "./modules/members/routes.js";
import debtsRoutes from "./modules/debts/routes.js";
import sheetsRoutes from "./modules/sheets/routes.js";
import reportsRoutes from "./modules/reports/routes.js";
import staffRoutes from "./modules/staff/routes.js";
import branchesRoutes from "./modules/branches/routes.js";
import businessTypesRoutes from "./modules/business-types/routes.js";
import notificationsRoutes from "./modules/notifications/routes.js";
import manualsRoutes from "./modules/manuals/routes.js";
import aiRoutes from "./modules/ai/routes.js";
import billingRoutes from "./modules/billing/routes.js";
import referralsRoutes from "./modules/referrals/routes.js";
import storefrontRoutes from "./modules/storefront/routes.js";
import companyStoreRoutes from "./modules/company-store/routes.js";
import adminRoutes from "./modules/admin/routes.js";
import { startScheduler } from "./jobs/scheduler.js";
import { serviceDb } from "@elaviko/db";

const app = Fastify({
  logger: false,
  trustProxy: true,
  bodyLimit: 25 * 1024 * 1024,
});

await app.register(cors, {
  origin: [config.WEB_URL, "http://localhost:3688"],
  credentials: true,
});

await app.register(cookie, {
  secret: config.SESSION_SECRET,
});

await app.register(multipart, {
  limits: { fileSize: 8 * 1024 * 1024 },
});

await app.register(fastifyStatic, {
  root: resolve(config.STORAGE_LOCAL_DIR),
  prefix: "/uploads/",
  decorateReply: false,
});

await app.register(errorPlugin);
await app.register(rateLimitPlugin);
await app.register(wsPlugin);
await app.register(totpPlugin);
await app.register(sessionPlugin);
await app.register(rlsPlugin);

app.get("/api/health", async () => {
  await serviceDb.$queryRaw`SELECT 1`;
  return {
    ok: true,
    service: "elaviko-api",
    env: config.NODE_ENV,
    tz: config.APP_TZ,
    time: new Date().toISOString(),
  };
});

app.get("/api/version", async () => ({
  name: "Elaviko",
  version: "0.1.0",
  footer: "Powered by Meridian smartOS",
}));

await app.register(authRoutes);
await app.register(passwordResetRoutes);
await app.register(storesRoutes);
await app.register(onboardingRoutes);
await app.register(categoriesRoutes);
await app.register(productsRoutes);
await app.register(productUploadRoutes);
await app.register(ordersRoutes);
await app.register(paymentsRoutes);
await app.register(bookingsRoutes);
await app.register(membersRoutes);
await app.register(debtsRoutes);
await app.register(sheetsRoutes);
await app.register(reportsRoutes);
await app.register(staffRoutes);
await app.register(branchesRoutes);
await app.register(businessTypesRoutes);
await app.register(notificationsRoutes);
await app.register(manualsRoutes);
await app.register(aiRoutes);
await app.register(billingRoutes);
await app.register(referralsRoutes);
await app.register(storefrontRoutes);
await app.register(companyStoreRoutes);
await app.register(adminRoutes);

const port = config.API_PORT;
await app.listen({ port, host: "0.0.0.0" });
logger.info(`Elaviko API listening on http://localhost:${port}`);

startScheduler();
