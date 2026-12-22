import type { FastifyInstance } from "fastify";
import {
  registerVendorSchema,
  loginVendorSchema,
  setupPinSchema,
  unlockPinSchema,
} from "@elaviko/shared";
import { registerVendor, loginVendor } from "./service.js";
import {
  createSession,
  getAuthFromRequest,
  revokeSessionByToken,
} from "./session.js";
import { setupVendorPin, unlockVendorPin } from "./pin.js";
import {
  setSessionCookie,
  clearSessionCookie,
  SESSION_COOKIE,
} from "../../lib/cookies.js";
import { welcomeTemplate, sendMail, isLiveMailMode } from "@elaviko/mail";
import { config } from "../../config.js";
import { logger } from "../../logger.js";

export default async function authRoutes(app: FastifyInstance) {
  app.post("/api/auth/register", async (req, reply) => {
    const body = registerVendorSchema.parse(req.body);
    const { store, user } = await registerVendor(body);

    const { token } = await createSession({
      storeId: store.id,
      vendorUserId: user.id,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    setSessionCookie(reply, token);

    const tpl = welcomeTemplate({
      name: user.name,
      storeName: store.name,
      storefrontUrl: `${config.WEB_URL}/s/${store.slug}`,
      portalUrl: `${config.WEB_URL}/vendor`,
      isTestMode: !isLiveMailMode(),
    });
    sendMail({
      to: user.email,
      subject: tpl.subject,
      html: tpl.html,
      text: tpl.text,
    }).catch((err) => logger.warn({ err }, "Welcome email failed"));

    return reply.status(201).send({
      ok: true,
      store: {
        id: store.id,
        slug: store.slug,
        name: store.name,
        businessType: store.businessType,
        tier: store.tierSlug,
      },
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  });

  app.post("/api/auth/login", async (req, reply) => {
    const body = loginVendorSchema.parse(req.body);
    const user = await loginVendor(body.email, body.password);

    const { token } = await createSession({
      storeId: user.storeId,
      vendorUserId: user.id,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    setSessionCookie(reply, token);

    return reply.send({
      ok: true,
      store: {
        id: user.store.id,
        slug: user.store.slug,
        name: user.store.name,
        businessType: user.store.businessType,
        tier: user.store.tierSlug,
      },
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  });

  app.post("/api/auth/logout", async (req, reply) => {
    const raw = req.cookies[SESSION_COOKIE];
    if (raw) await revokeSessionByToken(raw);
    clearSessionCookie(reply);
    return reply.send({ ok: true });
  });

  app.get("/api/auth/me", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    return reply.send({
      ok: true,
      user: {
        id: ctx.vendorUserId,
        email: ctx.email,
        name: ctx.name,
        role: ctx.role,
        storeId: ctx.storeId,
        isAdmin: ctx.isAdmin,
      },
    });
  });

  app.post("/api/auth/pin/setup", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);
    const body = setupPinSchema.parse(req.body);
    await setupVendorPin(ctx.vendorUserId, body.pin, body.deviceId);
    return reply.send({ ok: true });
  });

  app.post("/api/auth/pin/unlock", async (req, reply) => {
    const body = unlockPinSchema.parse(req.body);
    const ctx = await getAuthFromRequest(req);
    await unlockVendorPin(ctx.vendorUserId, body.pin, body.deviceId);
    return reply.send({ ok: true, unlocked: true });
  });
}