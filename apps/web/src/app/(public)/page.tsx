import { serviceDb } from "@elaviko/db";
import { Hero } from "@/components/public/Hero";
import { HowItWorks } from "@/components/public/HowItWorks";
import { PricingPreview } from "@/components/public/PricingPreview";
import { Testimonials } from "@/components/public/Testimonials";
import { CtaBand } from "@/components/public/CtaBand";
import { AdSlot } from "@/components/public/AdSlot";
import { StructuredData } from "@/components/public/StructuredData";
import { organizationJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [homepage, plans, ads, testimonials] = await Promise.all([
    serviceDb.homepageConfig.findFirst(),
    serviceDb.tierConfig.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    serviceDb.adsConfig.findFirst(),
    serviceDb.testimonial.findMany({
      where: { isPublished: true, isPlaceholder: false },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const heroData = homepage
    ? {
        heroEyebrow: homepage.heroEyebrow,
        heroHeadline: homepage.heroHeadline,
        heroSubheadline: homepage.heroSubheadline,
        primaryCtaLabel: homepage.primaryCtaLabel,
        primaryCtaUrl: homepage.primaryCtaUrl,
        secondaryCtaLabel: homepage.secondaryCtaLabel,
        secondaryCtaUrl: homepage.secondaryCtaUrl,
        trustBadges: homepage.trustBadges,
        counters: (homepage.counters as Array<{ label: string; value: string }>) ?? [],
      }
    : {
        heroHeadline: "Run your entire business from one premium mobile-first platform",
        heroSubheadline:
          "Sell online, manage orders, bookings, members, debts, stock and daily reports — with M-Pesa STK push, PWA offline access, and zero commission.",
        primaryCtaLabel: "Start 30-day Premium free",
        primaryCtaUrl: "/register",
        secondaryCtaLabel: "See pricing",
        secondaryCtaUrl: "/pricing",
        trustBadges: ["No commission", "Own M-Pesa Daraja", "Works offline"],
        counters: [],
      };

  return (
    <>
      <StructuredData data={organizationJsonLd()} />
      <Hero data={heroData} />
      <HowItWorks />
      <PricingPreview
        plans={plans.map((p) => ({
          slug: p.slug,
          name: p.name,
          priceMonthlyKes: p.priceMonthlyKes,
          priceAnnualKes: p.priceAnnualKes,
          priceLifetimeKes: p.priceLifetimeKes,
          features: p.features as Record<string, boolean>,
          limits: p.limits as Record<string, unknown>,
        }))}
      />
      <Testimonials
        items={testimonials.map((t) => ({
          id: t.id,
          authorName: t.authorName,
          businessName: t.businessName,
          locationText: t.locationText,
          quote: t.quote,
          rating: t.rating,
        }))}
      />
      <AdSlot
        ads={
          ads
            ? {
                isEnabled: ads.isEnabled,
                adsenseClientId: ads.adsenseClientId,
                adsenseSlotId: ads.adsenseSlotId,
                customSnippet: ads.customSnippet,
              }
            : null
        }
      />
      <CtaBand />
    </>
  );
}