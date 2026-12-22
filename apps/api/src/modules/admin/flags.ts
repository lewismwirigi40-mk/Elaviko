import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { adminFeatureFlagSchema } from "@elaviko/shared";

export async function listAdminFlags() {
  return serviceDb.featureFlag.findMany({ orderBy: { key: "asc" } });
}

export async function upsertAdminFlag(input: unknown, actorId: string) {
  const body = adminFeatureFlagSchema.parse(input);

  const flag = await serviceDb.featureFlag.upsert({
    where: { key: body.key },
    update: {
      description: body.description,
      enabledForAll: body.enabledForAll,
      enabledStoreIds: body.enabledStoreIds,
      enabledTiers: body.enabledTiers,
    },
    create: {
      key: body.key,
      description: body.description,
      enabledForAll: body.enabledForAll,
      enabledStoreIds: body.enabledStoreIds,
      enabledTiers: body.enabledTiers,
    },
  });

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
        action: "admin.flag.upsert",
        entityType: "FeatureFlag",
        entityId: flag.id,
        after: body as object,
      },
    });
  }

  return flag;
}
