import { serviceDb } from "@elaviko/db";
import { adminSecuritySchema } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";
import { generateTotpSecret, buildTotpUri } from "../../plugins/totp.js";

export async function getAdminSecurityConfig() {
  const cfg = await serviceDb.adminSecurityConfig.findFirst();
  if (!cfg) throw new AppError(404, "SECURITY_CONFIG_NOT_FOUND", "Admin security config missing");
  return {
    adminEmail: cfg.adminEmail,
    totpEnabled: cfg.totpEnabled,
    maxLoginAttempts: cfg.maxLoginAttempts,
    lockoutMinutes: cfg.lockoutMinutes,
    updatedAt: cfg.updatedAt,
  };
}

export async function setupAdminTotp(actorId: string) {
  const cfg = await serviceDb.adminSecurityConfig.findFirst();
  if (!cfg) throw new AppError(404, "SECURITY_CONFIG_NOT_FOUND", "Admin security config missing");

  const secret = generateTotpSecret();
  const uri = buildTotpUri(cfg.adminEmail, secret);

  await serviceDb.adminSecurityConfig.update({
    where: { id: cfg.id },
    data: { totpSecret: secret, totpEnabled: true },
  });

  await logAdminSecurity("admin.security.totp_setup", actorId);
  return { secret, uri };
}

export async function updateAdminSecuritySettings(input: unknown, actorId: string) {
  const body = adminSecuritySchema.parse(input);
  const cfg = await serviceDb.adminSecurityConfig.findFirst();
  if (!cfg) throw new AppError(404, "SECURITY_CONFIG_NOT_FOUND", "Admin security config missing");

  const updated = await serviceDb.adminSecurityConfig.update({
    where: { id: cfg.id },
    data: {
      totpEnabled: body.totpRequired,
      maxLoginAttempts: body.maxLoginAttempts,
      lockoutMinutes: body.lockoutMinutes,
    },
  });

  await logAdminSecurity("admin.security.update", actorId, {
    totpRequired: body.totpRequired,
    maxLoginAttempts: body.maxLoginAttempts,
    lockoutMinutes: body.lockoutMinutes,
  });

  return {
    totpEnabled: updated.totpEnabled,
    maxLoginAttempts: updated.maxLoginAttempts,
    lockoutMinutes: updated.lockoutMinutes,
  };
}

async function logAdminSecurity(action: string, actorId: string, after?: object) {
  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });
  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorId,
        actorType: "admin",
        action,
        entityType: "AdminSecurityConfig",
        entityId: company.id,
        after,
      },
    });
  }
}
