import { serviceDb } from "../src/service-role.js";
import { COMPANY_DEFAULTS } from "@elaviko/shared";

const defaultGlobals: Array<{ key: string; value: unknown }> = [
  { key: "company.whatsapp", value: COMPANY_DEFAULTS.whatsapp },
  { key: "company.email", value: COMPANY_DEFAULTS.email },
  {
    key: "company.footer",
    value: "Powered by Meridian smartOS",
  },
  {
    key: "company.tagline",
    value: "Sell. Manage. Grow.",
  },
  {
    key: "company.about",
    value:
      "Enabling Local and Venture Businesses through Integrated Knowledge and Operations.",
  },
  {
    key: "homepage.hero",
    value: {
      heroEyebrow: "Built for Kenyan & East African SMEs",
      heroHeadline: "Run your entire business from one premium mobile-first platform",
      heroSubheadline:
        "Sell online, manage orders, bookings, members, debts, stock and daily reports — with M-Pesa STK push, PWA offline access, and a live storefront in minutes.",
      primaryCtaLabel: "Start 30-day Premium free",
      primaryCtaUrl: "/register",
      secondaryCtaLabel: "See pricing",
      secondaryCtaUrl: "/pricing",
      trustBadges: [
        "No commission on sales",
        "Own M-Pesa Daraja",
        "Works offline",
        "M-Pesa STK ready",
      ],
      counters: [
        { label: "Setup time", value: "Under 5 min" },
        { label: "Trial included", value: "30 days Premium" },
        { label: "Sales commission", value: "0%" },
      ],
    },
  },
  {
    key: "ads.config",
    value: {
      adsenseClientId: "",
      adsenseSlotId: "",
      customSnippet: "",
      isEnabled: false,
    },
  },
  {
    key: "referral.rules",
    value: {
      enabled: true,
      firstPaidMonthDiscountPercent: 50,
      flagSignalThreshold: 2,
      rules: [
        { milestone: 3, freeDays: 30, isPremiumDoubled: true },
        { milestone: 10, freeDays: 90, isPremiumDoubled: true },
        { milestone: 25, freeDays: 365, isPremiumDoubled: true },
      ],
    },
  },
  {
    key: "billing.config",
    value: {
      gracePeriodDays: 30,
      graceWarningDays: [5, 2],
      storefrontPauseDaysAfterGrace: 7,
      lifetimeTiers: 1,
    },
  },
];

export async function seedSettings(): Promise<void> {
  for (const item of defaultGlobals) {
    await serviceDb.globalSetting.upsert({
      where: { key: item.key },
      update: {},
      create: { key: item.key, value: item.value as object },
    });
  }

  const existingHomepage = await serviceDb.homepageConfig.findFirst();
  if (!existingHomepage) {
    const hero = defaultGlobals.find((g) => g.key === "homepage.hero")!.value as {
      heroEyebrow: string;
      heroHeadline: string;
      heroSubheadline: string;
      primaryCtaLabel: string;
      primaryCtaUrl: string;
      secondaryCtaLabel: string;
      secondaryCtaUrl: string;
      trustBadges: string[];
      counters: Array<{ label: string; value: string }>;
    };
    await serviceDb.homepageConfig.create({
      data: {
        heroEyebrow: hero.heroEyebrow,
        heroHeadline: hero.heroHeadline,
        heroSubheadline: hero.heroSubheadline,
        primaryCtaLabel: hero.primaryCtaLabel,
        primaryCtaUrl: hero.primaryCtaUrl,
        secondaryCtaLabel: hero.secondaryCtaLabel,
        secondaryCtaUrl: hero.secondaryCtaUrl,
        trustBadges: hero.trustBadges,
        counters: hero.counters,
      },
    });
  }

  const existingAds = await serviceDb.adsConfig.findFirst();
  if (!existingAds) {
    await serviceDb.adsConfig.create({
      data: {
        adsenseClientId: "",
        adsenseSlotId: "",
        customSnippet: "",
        isEnabled: false,
      },
    });
  }

  console.log("[seed:settings] Global settings, homepage & ads ready");
}