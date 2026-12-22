import type { FastifyInstance } from "fastify";
import { serviceDb } from "@elaviko/db";
import { adminLoginSchema, adminTotpSchema } from "@elaviko/shared";
import { verifyPassword } from "../../lib/argon.js";
import { createSession } from "../auth/session.js";
import { setAdminCookie, clearAdminCookie, ADMIN_COOKIE } from "../../lib/cookies.js";
import { AppError } from "../../plugins/error.js";
import { requireTotp, generateTotpSecret, buildTotpUri } from "../../plugins/totp.js";
import { sha256Hex } from "../../lib/ids.js";

export default async function adminAuthRoutes(app: FastifyInstance) {
  app.post("/api/admin/auth/login", async (req, reply) => {
    const body = adminLoginSchema.parse(req.body);

    const cfg = await serviceDb.adminSecurityConfig.findFirst({
      where: { adminEmail: body.email.toLowerCase() },
    });
    if (!cfg) {
      throw new AppError(401, "INVALID_ADMIN_CREDENTIALS", "Invalid admin credentials");
    }

    const ok = await verifyPassword(cfg.adminPasswordHash, body.password);
    if (!ok) {
      throw new AppError(401, "INVALID_ADMIN_CREDENTIALS", "Invalid admin credentials");
    }

    const company = await serviceDb.store.findFirst({
      where: { isCompanyStore: true },
      select: { id: true },
    });
    const adminUser = await serviceDb.vendorUser.findUnique({
      where: { email: cfg.adminEmail },
    });
    if (!company || !adminUser) {
      throw new AppError(500, "ADMIN_MISCONFIGURED", "Admin account not initialized");
    }

    const { token } = await createSession({
      storeId: company.id,
      vendorUserId: adminUser.id,
      isAdmin: true,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    setAdminCookie(reply, token);

    return reply.send({
      ok: true,
      totpRequired: cfg.totpEnabled,
      totpSetupUri: cfg.totpEnabled ? null : buildTotpUri(cfg.adminEmail, cfg.totpSecret ?? generateTotpSecret()),
    });
  });

  app.post("/api/admin/auth/totp", async (req, reply) => {
    const body = adminTotpSchema.parse(req.body);
    const raw = req.cookies[ADMIN_COOKIE];
    if (!raw) throw new AppError(401, "UNAUTHENTICATED", "Admin login required first");

    const cfg = await serviceDb.adminSecurityConfig.findFirst();
    if (!cfg?.totpEnabled || !cfg.totpSecret) {
      throw new AppError(400, "TOTP_NOT_CONFIGURED", "TOTP is not configured");
    }

    requireTotp(cfg.totpSecret, body.totpCode);
    return reply.send({ ok: true, verified: true });
  });

  app.post("/api/admin/auth/logout", async (_req, reply) => {
    clearAdminCookie(reply);
    return reply.send({ ok: true });
  });

  app.get("/api/admin/auth/me", async (req, reply) => {
    const raw = req.cookies[ADMIN_COOKIE];
    if (!raw) throw new AppError(401, "UNAUTHENTICATED", "Admin session required");
    const session = await serviceDb.session.findUnique({
      where: { tokenHash: sha256Hex(raw) },
      include: { vendorUser: true },
    });
    if (!session || session.revokedAt || session.expiresAt < new Date() || !session.isAdmin) {
      throw new AppError(401, "ADMIN_SESSION_INVALID", "Admin session expired");
    }
    return reply.send({
      ok: true,
      admin: {
        id: session.vendorUser?.id,
        email: session.vendorUser?.email,
        isAdmin: true,
      },
    });
  });
}
