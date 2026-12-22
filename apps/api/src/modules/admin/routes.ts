import type { FastifyInstance } from "fastify";
import { getAuthFromRequest } from "../auth/session.js";
import { AppError } from "../../plugins/error.js";
import {
  adminVendorActionSchema,
  adminImpersonateSchema,
  adminAddonSchema,
} from "@elaviko/shared";
import adminAuthRoutes from "./auth.js";
import {
  listVendors,
  getVendorDetail,
  adminVendorAction,
} from "./vendors.js";
import {
  listAdminTiers,
  upsertAdminTier,
  listAdminAddons,
  addAdminAddon,
} from "./tiers.js";
import { listAdminFlags, upsertAdminFlag } from "./flags.js";
import {
  listAdminBillingOverview,
  confirmPlatformSubscriptionPayment,
  markStoreLockedByAdmin,
} from "./billing.js";
import {
  listReferralFlags,
  adminReviewReferralFlag,
} from "./referral-queue.js";
import { listSurveyVersions, createSurveyVersion } from "./survey.js";
import {
  listAiQas,
  createAdminAiQa,
  adminAnswerQueuedAi,
  adminPendingAiQueue,
  verifyAndApproveAiQa,
} from "./ai-qa.js";
import {
  listAdminManuals,
  createAdminManual,
  updateAdminManual,
  publishAdminManual,
} from "./manuals.js";
import {
  listAdminBlogs,
  createAdminBlog,
  updateAdminBlog,
  deleteAdminBlog,
} from "./blog.js";
import {
  getAdminHomepageConfig,
  updateAdminHomepage,
  updateAdminAds,
} from "./homepage.js";
import {
  listAdminDigitalProducts,
  createAdminDigitalProduct,
  updateAdminDigitalProduct,
  listDigitalProductOrders,
  adminConfirmDigitalOrderPaid,
} from "./digital-products.js";
import {
  listAdminBroadcasts,
  sendAdminBroadcast,
} from "./broadcasts.js";
import { listAdminAuditLogs, listSecurityEvents } from "./audit.js";
import {
  getAdminSecurityConfig,
  setupAdminTotp,
  updateAdminSecuritySettings,
} from "./security.js";
import { startAdminImpersonation } from "./impersonate.js";

async function requireAdmin(req: Parameters<typeof getAuthFromRequest>[0]) {
  const ctx = await getAuthFromRequest(req, { adminOnly: true });
  if (!ctx.isAdmin) {
    throw new AppError(403, "FORBIDDEN", "Admin access required");
  }
  return ctx;
}

export default async function adminRoutes(app: FastifyInstance) {
  await app.register(adminAuthRoutes);

  // Vendors
  app.get("/api/admin/vendors", async (req, reply) => {
    await requireAdmin(req);
    const q = req.query as Record<string, string | undefined>;
    const result = await listVendors({
      search: q.search,
      page: q.page ? Number(q.page) : 1,
      pageSize: q.pageSize ? Number(q.pageSize) : 25,
    });
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/admin/vendors/:id", async (req, reply) => {
    await requireAdmin(req);
    const { id } = req.params as { id: string };
    const vendor = await getVendorDetail(id);
    return reply.send({ ok: true, vendor });
  });

  app.post("/api/admin/vendors/action", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const body = adminVendorActionSchema.parse(req.body);
    const result = await adminVendorAction({
      storeId: body.storeId,
      action: body.action,
      tierSlug: body.tierSlug,
      reason: body.reason,
      actorId: ctx.vendorUserId,
    });
       return reply.send(result);
  });

  app.post("/api/admin/vendors/impersonate", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const body = adminImpersonateSchema.parse(req.body);
    const result = await startAdminImpersonation({
      adminUserId: ctx.vendorUserId,
      input: body,
    });
    return reply.status(201).send(result);
  });

  // Tiers & addons
  app.get("/api/admin/tiers", async (req, reply) => {
    await requireAdmin(req);
    const tiers = await listAdminTiers();
    return reply.send({ ok: true, tiers });
  });

  app.put("/api/admin/tiers", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const tier = await upsertAdminTier(req.body, ctx.vendorUserId);
    return reply.send({ ok: true, tier });
  });

  app.get("/api/admin/addons", async (req, reply) => {
    await requireAdmin(req);
    const addons = await listAdminAddons();
    return reply.send({ ok: true, addons });
  });

  app.post("/api/admin/addons", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const body = adminAddonSchema.parse(req.body);
    const addon = await addAdminAddon(body, ctx.vendorUserId);
    return reply.status(201).send({ ok: true, addon });
  });

  // Feature flags
  app.get("/api/admin/flags", async (req, reply) => {
    await requireAdmin(req);
    const flags = await listAdminFlags();
    return reply.send({ ok: true, flags });
  });

  app.put("/api/admin/flags", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const flag = await upsertAdminFlag(req.body, ctx.vendorUserId);
    return reply.send({ ok: true, flag });
  });

  // Billing
  app.get("/api/admin/billing", async (req, reply) => {
    await requireAdmin(req);
    const overview = await listAdminBillingOverview();
    return reply.send({ ok: true, ...overview });
  });

  app.post("/api/admin/billing/confirm", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const body = req.body as {
      paymentId: string;
      storeId: string;
      tierSlug: "free" | "basic" | "premium" | "lifetime";
      billingCycle: "monthly" | "annual" | "lifetime";
      amountKes: number;
    };
    const result = await confirmPlatformSubscriptionPayment({
      ...body,
      actorId: ctx.vendorUserId,
    });
    return reply.send(result);
  });

  app.post("/api/admin/billing/lock", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const body = req.body as { storeId: string; reason: string };
    const result = await markStoreLockedByAdmin(body.storeId, body.reason, ctx.vendorUserId);
    return reply.send(result);
  });

  // Referral flags
  app.get("/api/admin/referrals/flags", async (req, reply) => {
    await requireAdmin(req);
    const q = req.query as { status?: string };
    const flags = await listReferralFlags(q.status);
    return reply.send({ ok: true, flags });
  });

  app.post("/api/admin/referrals/flags/review", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const body = req.body as {
      flagId: string;
      decision: "approve" | "reject" | "dismiss";
      reason: string;
    };
    const result = await adminReviewReferralFlag({
      ...body,
      actorId: ctx.vendorUserId,
    });
    return reply.send(result);
  });

  // Survey
  app.get("/api/admin/survey", async (req, reply) => {
    await requireAdmin(req);
    const versions = await listSurveyVersions();
    return reply.send({ ok: true, versions });
  });

  app.post("/api/admin/survey", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const survey = await createSurveyVersion(req.body, ctx.vendorUserId);
    return reply.status(201).send({ ok: true, survey });
  });

  // AI Q&A + queue
  app.get("/api/admin/ai/qas", async (req, reply) => {
    await requireAdmin(req);
    const q = req.query as { page?: string; pageSize?: string };
    const result = await listAiQas({
      page: q.page ? Number(q.page) : 1,
      pageSize: q.pageSize ? Number(q.pageSize) : 25,
    });
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/admin/ai/qas", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const qa = await createAdminAiQa(req.body, ctx.vendorUserId);
    return reply.status(201).send({ ok: true, qa });
  });

  app.post("/api/admin/ai/qas/:id/approve", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const { id } = req.params as { id: string };
    const qa = await verifyAndApproveAiQa(id, ctx.vendorUserId);
    return reply.send({ ok: true, qa });
  });

  app.get("/api/admin/ai/queue", async (req, reply) => {
    await requireAdmin(req);
    const q = req.query as { page?: string; pageSize?: string };
    const result = await adminPendingAiQueue(
      q.page ? Number(q.page) : 1,
      q.pageSize ? Number(q.pageSize) : 25,
    );
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/admin/ai/queue/answer", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const result = await adminAnswerQueuedAi(req.body, ctx.vendorUserId);
    return reply.send(result);
  });

  // Manuals
  app.get("/api/admin/manuals", async (req, reply) => {
    await requireAdmin(req);
    const manuals = await listAdminManuals();
    return reply.send({ ok: true, manuals });
  });

  app.post("/api/admin/manuals", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const manual = await createAdminManual(req.body, ctx.vendorUserId);
    return reply.status(201).send({ ok: true, manual });
  });

  app.patch("/api/admin/manuals/:id", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const { id } = req.params as { id: string };
    const manual = await updateAdminManual(id, req.body, ctx.vendorUserId);
    return reply.send({ ok: true, manual });
  });

  app.post("/api/admin/manuals/publish", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const manual = await publishAdminManual(req.body, ctx.vendorUserId);
    return reply.send({ ok: true, manual });
  });

  // Blog
  app.get("/api/admin/blog", async (req, reply) => {
    await requireAdmin(req);
    const posts = await listAdminBlogs();
    return reply.send({ ok: true, posts });
  });

  app.post("/api/admin/blog", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const post = await createAdminBlog(req.body, ctx.vendorUserId);
    return reply.status(201).send({ ok: true, post });
  });

  app.patch("/api/admin/blog/:id", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const { id } = req.params as { id: string };
    const post = await updateAdminBlog(id, req.body, ctx.vendorUserId);
    return reply.send({ ok: true, post });
  });

  app.delete("/api/admin/blog/:id", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const { id } = req.params as { id: string };
    await deleteAdminBlog(id, ctx.vendorUserId);
    return reply.send({ ok: true });
  });

  // Homepage + Ads
  app.get("/api/admin/homepage", async (req, reply) => {
    await requireAdmin(req);
    const config = await getAdminHomepageConfig();
    return reply.send({ ok: true, ...config });
  });

  app.put("/api/admin/homepage", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const homepage = await updateAdminHomepage(req.body, ctx.vendorUserId);
    return reply.send({ ok: true, homepage });
  });

  app.put("/api/admin/ads", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const ads = await updateAdminAds(req.body, ctx.vendorUserId);
    return reply.send({ ok: true, ads });
  });

  // Digital products
  app.get("/api/admin/digital-products", async (req, reply) => {
    await requireAdmin(req);
    const products = await listAdminDigitalProducts();
    const orders = await listDigitalProductOrders();
    return reply.send({ ok: true, products, orders });
  });

  app.post("/api/admin/digital-products", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const product = await createAdminDigitalProduct(req.body, ctx.vendorUserId);
    return reply.status(201).send({ ok: true, product });
  });

  app.patch("/api/admin/digital-products/:id", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const { id } = req.params as { id: string };
    const product = await updateAdminDigitalProduct(id, req.body, ctx.vendorUserId);
    return reply.send({ ok: true, product });
  });

  app.post("/api/admin/digital-orders/:id/confirm-paid", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const { id } = req.params as { id: string };
    const result = await adminConfirmDigitalOrderPaid(id, ctx.vendorUserId);
    return reply.send(result);
  });

  // Broadcasts
  app.get("/api/admin/broadcasts", async (req, reply) => {
    await requireAdmin(req);
    const broadcasts = await listAdminBroadcasts();
    return reply.send({ ok: true, broadcasts });
  });

  app.post("/api/admin/broadcasts", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const result = await sendAdminBroadcast(req.body, ctx.vendorUserId);
    return reply.status(201).send({ ok: true, ...result });
  });

  // Audit + security
  app.get("/api/admin/audit", async (req, reply) => {
    await requireAdmin(req);
    const q = req.query as Record<string, string | undefined>;
    const result = await listAdminAuditLogs({
      storeId: q.storeId,
      action: q.action,
      page: q.page ? Number(q.page) : 1,
      pageSize: q.pageSize ? Number(q.pageSize) : 25,
    });
    return reply.send({ ok: true, ...result });
  });

  app.get("/api/admin/security", async (req, reply) => {
    await requireAdmin(req);
    const config = await getAdminSecurityConfig();
    const events = await listSecurityEvents();
    return reply.send({ ok: true, config, events });
  });

  app.post("/api/admin/security/totp/setup", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const result = await setupAdminTotp(ctx.vendorUserId);
    return reply.send({ ok: true, ...result });
  });

  app.put("/api/admin/security", async (req, reply) => {
    const ctx = await requireAdmin(req);
    const result = await updateAdminSecuritySettings(req.body, ctx.vendorUserId);
    return reply.send({ ok: true, config: result });
  });
}
