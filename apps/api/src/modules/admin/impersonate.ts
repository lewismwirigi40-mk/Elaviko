import { serviceDb } from "@elaviko/db";
import { adminImpersonateSchema } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";
import { generateOpaqueToken, sha256Hex } from "../../lib/ids.js";

/**
 * Audited impersonation: issues a short-lived session token scoped to a vendor,
 * records before/after in AuditLog, and never exposes secrets or credential edits.
 */
export async function startAdminImpersonation(params: {
  adminUserId: string;
  input: unknown;
}) {
  const body = adminImpersonateSchema.parse(params.input);

  const target = await serviceDb.vendorUser.findFirst({
    where: { id: body.vendorUserId, storeId: body.storeId },
    include: { store: true },
  });
  if (!target) throw new AppError(404, "VENDOR_USER_NOT_FOUND", "Vendor user not found");

  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + body.ttlMinutes * 60 * 1000);

  await serviceDb.session.create({
    data: {
      tokenHash,
      storeId: body.storeId,
      vendorUserId: target.id,
      isAdmin: false,
      expiresAt,
    },
  });

  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });

  await serviceDb.auditLog.create({
    data: {
      storeId: company?.id ?? body.storeId,
      actorId: params.adminUserId,
      actorType: "admin",
      action: "admin.vendor.impersonate",
      entityType: "VendorUser",
      entityId: target.id,
      after: {
        targetStoreId: body.storeId,
        targetEmail: target.email,
        ttlMinutes: body.ttlMinutes,
        expiresAt: expiresAt.toISOString(),
      },
      reason: body.reason,
    },
  });

  return {
    ok: true,
    token: rawToken,
    expiresAt,
    impersonated: {
      storeId: body.storeId,
      storeName: target.store.name,
      storeSlug: target.store.slug,
      vendorUserId: target.id,
      email: target.email,
      role: target.role,
    },
  };
}
