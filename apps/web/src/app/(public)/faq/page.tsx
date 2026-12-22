import { buildPageMetadata } from "@/lib/seo";
import { Faq } from "@/components/public/Faq";

export const metadata = buildPageMetadata({
  title: "FAQ — Elaviko",
  description:
    "Answers about commissions, M-Pesa STK, offline mode, referrals, trials, and how Elaviko works for salons, restaurants, cosmetics, and retail.",
  path: "/faq",
});

export default function FaqPage() {
  return <Faq />;
}