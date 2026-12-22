import { serviceDb } from "@elaviko/db";
import { adminHomepageSchema, adminAdsSchema } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export async function getAdminHomepageConfig() {
  const homepage = await serviceDb.homepageConfig.findFirst();
  const ads = await serviceDb.adsConfig.findFirst();
  if (!homepage) throw new AppError(404, "HOMEPAGE_NOT_FOUND", "Homepage config missing");
  return { homepage, ads };
}

export async function updateAdminHomepage(input: unknown, actorId: string) {
  const body = adminHomepageSchema.parse(input);
  const existing = await serviceDb.homepageConfig.findFirst();
  if (!existing) throw new AppError(404, "HOMEPAGE_NOT_FOUND", "Homepage config missing");

  const updated = await serviceDb.homepageConfig.update({
    where: { id: existing.id },
    data: {
      heroEyebrow: body.heroEyebrow,
      heroHeadline: body.heroHeadline,
      heroSubheadline: body.heroSubheadline,
      primaryCtaLabel: body.primaryCtaLabel,
      primaryCtaUrl: body.primaryCtaUrl,
      secondaryCtaLabel: body.secondaryCtaLabel,
      secondaryCtaUrl: body.secondaryCtaUrl,
      trustBadges: body.trustBadges,
      counters: body.counters as object,
    },
  });

  await logAdmin("admin.homepage.update", updated.id, actorId, {});
  return updated;
}

export async function updateAdminAds(input: unknown, actorId: string) {
  const body = adminAdsSchema.parse(input);
  const existing = await serviceDb.adsConfig.findFirst();
  if (!existing) throw new AppError(404, "ADS_CONFIG_NOT_FOUND", "Ads config missing");

  const updated = await serviceDb.adsConfig.update({
    where: { id: existing.id },
    data: {
      adsenseClientId: body.adsenseClientId,
      adsenseSlotId: body.adsenseSlotId,
      customSnippet: body.customSnippet,
      isEnabled: body.isEnabled,
    },
  });

  await logAdmin("admin.ads.update", updated.id, actorId, {
    isEnabled: updated.isEnabled,
  });
  return updated;
}

async function logAdmin(action: string, entityId: string, actorId: string, after: object) {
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
        entityType: "HomepageConfig",
        entityId,
        after,
      },
    });
  }
}
