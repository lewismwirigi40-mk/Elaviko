import { serviceDb } from "@elaviko/db";
import { buildPageMetadata } from "@/lib/seo";
import { PricingPreview } from "@/components/public/PricingPreview";
import { Faq } from "@/components/public/Faq";
import { CtaBand } from "@/components/public/CtaBand";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Pricing — Elaviko",
  description:
    "Transparent pricing for Elaviko: Free, Basic KES 499/month, Premium KES 1,199/month (annual saves 2 months), and Lifetime. Zero commission on your sales.",
  path: "/pricing",
});

export default async function PricingPage() {
  const plans = await serviceDb.tierConfig.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <>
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
      <Faq />
      <CtaBand />
    </>
  );
}