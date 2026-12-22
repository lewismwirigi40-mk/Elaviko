import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { adminTierSchema } from "@elaviko/shared";

export async function listAdminTiers() {
  return serviceDb.tierConfig.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function upsertAdminTier(input: unknown, actorId: string) {
  const body = adminTierSchema.parse(input);

  const tier = await serviceDb.tierConfig.upsert({
    where: { slug: body.slug },
    update: {
      name: body.name,
      priceMonthlyKes: body.priceMonthlyKes,
      priceAnnualKes: body.priceAnnualKes,
      priceLifetimeKes: body.priceLifetimeKes,
      annualFreeMonths: body.annualFreeMonths,
      limits: body.limits as object,
      perTypeLimits: body.perTypeLimits as object,
      features: body.features as object,
      isActive: body.isActive,
      sortOrder: body.sortOrder,
    },
    create: {
      slug: body.slug,
      name: body.name,
      priceMonthlyKes: body.priceMonthlyKes,
      priceAnnualKes: body.priceAnnualKes,
      priceLifetimeKes: body.priceLifetimeKes,
      annualFreeMonths: body.annualFreeMonths,
      limits: body.limits as object,
      perTypeLimits: body.perTypeLimits as object,
      features: body.features as object,
      isActive: body.isActive,
      sortOrder: body.sortOrder,
    },
  });

  await serviceDb.auditLog.create({
    data: {
      storeId: (await serviceDb.store.findFirst({ where: { isCompanyStore: true }, select: { id: true } }))!.id,
      actorId,
      actorType: "admin",
      action: "admin.tier.upsert",
      entityType: "TierConfig",
      entityId: tier.id,
      after: body as object,
    },
  });

  return tier;
}

export async function addAdminAddon(input: {
  key: string;
  name: string;
  description?: string;
  priceMonthlyKes: number;
  isActive: boolean;
}, actorId: string) {
  const addon = await serviceDb.addonConfig.upsert({
    where: { key: input.key },
    update: {
      name: input.name,
      description: input.description,
      priceMonthlyKes: input.priceMonthlyKes,
      isActive: input.isActive,
    },
    create: {
      key: input.key,
      name: input.name,
      description: input.description,
      priceMonthlyKes: input.priceMonthlyKes,
      isActive: input.isActive,
    },
  });

  await serviceDb.auditLog.create({
    data: {
      storeId: (await serviceDb.store.findFirst({ where: { isCompanyStore: true }, select: { id: true } }))!.id,
      actorId,
      actorType: "admin",
      action: "admin.addon.upsert",
      entityType: "AddonConfig",
      entityId: addon.id,
      after: input as object,
    },
  });

  return addon;
}

export async function listAdminAddons() {
  return serviceDb.addonConfig.findMany({ orderBy: { name: "asc" } });
}
