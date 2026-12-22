import { buildPageMetadata } from "@/lib/seo";
import { HowItWorks } from "@/components/public/HowItWorks";
import { CtaBand } from "@/components/public/CtaBand";

export const metadata = buildPageMetadata({
  title: "How it works — Elaviko",
  description:
    "See how Kenyan and East African businesses set up their storefront in minutes, connect M-Pesa STK, and manage orders, bookings, members, and reports.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-4 pt-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
          How it works
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-[var(--fg)]">
          Everything your store needs — in four steps
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-[var(--fg-muted)]">
          No commission, no waiting for approval, and no complicated setup. From signup to your first sale in minutes.
        </p>
      </section>
      <HowItWorks />
      <CtaBand />
    </>
  );
}