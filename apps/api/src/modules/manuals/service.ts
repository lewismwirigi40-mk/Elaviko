import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { createNotification } from "../notifications/service.js";

export async function listManualsForStore(
  _tx: TenantDb,
  storeId: string,
  opts: { locale?: string } = {},
) {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: { businessType: true, tierSlug: true },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Store not found");

  const locale = opts.locale ?? "en";
  const manuals = await serviceDb.manual.findMany({
    where: { isPublished: true },
    orderBy: [{ chapterKey: "asc" }],
  });

  return manuals.filter((m) => {
    const scope = m.scope as {
      businessTypes?: string[];
      tiers?: string[];
      locale?: string;
    };
    const matchesLocale = !scope.locale || scope.locale === locale;
    const matchesType =
      !scope.businessTypes ||
      scope.businessTypes.length === 0 ||
      scope.businessTypes.includes(store.businessType);
    const matchesTier =
      !scope.tiers ||
      scope.tiers.length === 0 ||
      scope.tiers.includes(store.tierSlug);
    return matchesLocale && matchesType && matchesTier;
  });
}

export async function getManualBySlug(tx: TenantDb, storeId: string, slug: string) {
  const manual = await serviceDb.manual.findUnique({ where: { slug } });
  if (!manual || !manual.isPublished) {
    throw new AppError(404, "MANUAL_NOT_FOUND", "Manual chapter not found");
  }
  await tx.manualDownload.create({ data: { storeId, manualSlug: slug } });
  return manual;
}

export async function recordManualDownload(
  tx: TenantDb,
  storeId: string,
  manualSlug: string,
) {
  return tx.manualDownload.create({ data: { storeId, manualSlug } });
}

export async function publishManualNotification(
  manualId: string,
  title: string,
  version: string,
) {
  const manual = await serviceDb.manual.findUnique({ where: { id: manualId } });
  if (!manual) return;

  const scope = manual.scope as {
    businessTypes?: string[];
    tiers?: string[];
  };

  const stores = await serviceDb.store.findMany({
    where: {
      ...(scope.businessTypes && scope.businessTypes.length > 0
        ? { businessType: { in: scope.businessTypes as never[] } }
        : {}),
      ...(scope.tiers && scope.tiers.length > 0
        ? { tierSlug: { in: scope.tiers as never[] } }
        : {}),
    },
    select: { id: true, slug: true },
  });

  for (const s of stores) {
    await createNotification({
      storeId: s.id,
      type: "manual.published",
      title: `New manual chapter: ${title}`,
      body: `Version ${version} is now available in your vendor portal.`,
      data: { manualId, slug: manual.slug },
    });
  }
}