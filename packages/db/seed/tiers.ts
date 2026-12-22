import { serviceDb } from "../src/service-role.js";
import { DEFAULT_TIER_PRICES, TIER_SPEC } from "@elaviko/shared";

const tierNames: Record<string, string> = {
  free: "Free",
  basic: "Basic",
  premium: "Premium",
  lifetime: "Lifetime",
};

export async function seedTiers(): Promise<void> {
  const slugs = ["free", "basic", "premium", "lifetime"] as const;

  for (let i = 0; i < slugs.length; i++) {
    const slug = slugs[i]!;
    const price = DEFAULT_TIER_PRICES[slug];
    const spec = TIER_SPEC[slug];

    const features = {
      stk: spec.stk,
      membership: spec.membership,
      debts: spec.debts,
      fullReports: spec.fullReports,
      exports: spec.exports,
      ownBrandAndIcon: spec.ownBrandAndIcon,
      brandedQr: spec.brandedQr,
    };

    const limits = {
      products: spec.products,
      imagesPerProduct: spec.imagesPerProduct,
      orderHistoryDays: spec.orderHistoryDays,
      sheets: spec.sheets,
      sheetRows: spec.sheetRows,
      staffTotal: spec.staffTotal,
      branches: spec.branches,
    };

    await serviceDb.tierConfig.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        name: tierNames[slug]!,
        priceMonthlyKes: price.monthlyKes,
        priceAnnualKes: price.annualKes,
        priceLifetimeKes: price.lifetimeKes,
        annualFreeMonths: 2,
        limits,
        perTypeLimits: spec.perType,
        features,
        isActive: true,
        sortOrder: i,
      },
    });
  }

  const addons = [
    {
      key: "extra_branch",
      name: "Extra branch",
      description: "Add another physical branch or location to your store.",
      priceMonthlyKes: 299,
    },
    {
      key: "extra_staff_pack",
      name: "Extra staff pack",
      description: "Add 3 additional cashier or manager seats.",
      priceMonthlyKes: 199,
    },
  ];

  for (const addon of addons) {
    await serviceDb.addonConfig.upsert({
      where: { key: addon.key },
      update: {},
      create: { ...addon, isActive: true },
    });
  }

  const flags = [
    { key: "role_kitchen", description: "Enable Kitchen / Service provider role UI" },
    { key: "role_accountant", description: "Enable Accountant read-only money role UI" },
  ];

  for (const flag of flags) {
    await serviceDb.featureFlag.upsert({
      where: { key: flag.key },
      update: {},
      create: {
        key: flag.key,
        description: flag.description,
        enabledForAll: false,
        enabledStoreIds: [],
        enabledTiers: [],
      },
    });
  }

  console.log("[seed:tiers] Tiers, addons, and feature flags ready");
}