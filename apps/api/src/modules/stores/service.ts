import { serviceDb, type TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { getBranding, saveBranding, DEFAULT_BRANDING } from "./branding.js";
import {
  getSetting,
  upsertSetting,
  saveContact,
  saveHours,
  saveSocials,
  saveManualPayment,
  saveDarajaConfig,
  saveStoreProfile,
  DEFAULT_HOURS,
} from "./settings.js";

export async function getStoreFull(tx: TenantDb, storeId: string) {
  const store = await tx.store.findUnique({
    where: { id: storeId },
    include: {
      branches: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Store not found");

  const settings = await tx.storeSetting.findMany({ where: { storeId } });
  const settingsMap: Record<string, unknown> = {};
  for (const row of settings) settingsMap[row.key] = row.value;

  return {
    store: {
      id: store.id,
      slug: store.slug,
      name: store.name,
      businessType: store.businessType,
      tierSlug: store.tierSlug,
      isCompanyStore: store.isCompanyStore,
      locationText: store.locationText,
      billingPhone: store.billingPhone,
      referralCode: store.referralCode,
      graceStartedAt: store.graceStartedAt,
      graceEndsAt: store.graceEndsAt,
      lockedAt: store.lockedAt,
      storefrontPausedAt: store.storefrontPausedAt,
    },
    branches: store.branches,
    settings: {
      branding: await getBranding(tx, storeId),
      contact: settingsMap.contact ?? null,
      hours: settingsMap.hours ?? DEFAULT_HOURS,
      socials: settingsMap.socials ?? {},
      manual_payment: settingsMap.manual_payment ?? null,
      membership: settingsMap.membership ?? { enabled: false, discountPercent: 5 },
      delivery: settingsMap.delivery ?? { enabled: false, feeKes: 0 },
    },
  };
}

export async function updateStoreName(
  tx: TenantDb,
  storeId: string,
  name: string,
  updatedBy: string,
) {
  const updated = await tx.store.update({
    where: { id: storeId },
    data: { name: name.trim() },
  });
  await upsertSetting(tx, storeId, "profile_updated", { name: updated.name, at: new Date().toISOString() }, updatedBy);
  return updated;
}

export {
  saveBranding,
  saveContact,
  saveHours,
  saveSocials,
  saveManualPayment,
  saveDarajaConfig,
  saveStoreProfile,
  getBranding,
  DEFAULT_BRANDING,
};