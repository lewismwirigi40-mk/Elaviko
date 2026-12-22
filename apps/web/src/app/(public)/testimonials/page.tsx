import { serviceDb } from "@elaviko/db";
import { buildPageMetadata } from "@/lib/seo";
import { Testimonials } from "@/components/public/Testimonials";
import { CtaBand } from "@/components/public/CtaBand";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Testimonials — Elaviko",
  description:
    "Stories from real Kenyan and East African businesses using Elaviko to sell, manage, and grow.",
  path: "/testimonials",
});

export default async function TestimonialsPage() {
  const testimonials = await serviceDb.testimonial.findMany({
    where: { isPublished: true, isPlaceholder: false },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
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
      <CtaBand />
    </>
  );
}