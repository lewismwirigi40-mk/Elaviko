import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatKes } from "@/lib/format";

export interface PublicPlan {
  slug: string;
  name: string;
  priceMonthlyKes: number;
  priceAnnualKes: number;
  priceLifetimeKes: number | null;
  features: Record<string, boolean>;
  limits: Record<string, unknown>;
}

export function PricingPreview({ plans }: { plans: PublicPlan[] }) {
  return (
    <section className="border-t border-[var(--border)] bg-[var(--bg-subtle)]/50 py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <span className="inline-block rounded-full bg-[var(--primary)]/10 px-3.5 py-1 text-xs font-bold text-[var(--primary)]">
            0% commission on your sales · 30 days free Premium
          </span>
          <h2 className="mt-3 text-3xl font-extrabold text-[var(--fg)]">
            Simple pricing that scales with your business
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--fg-muted)]">
            Keep every shilling from your M-Pesa sales. Start free, upgrade when you need more products, staff, or branches.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-4">
          {plans.map((plan) => {
            const isPopular = plan.slug === "premium";
            return (
              <div
                key={plan.slug}
                className={`relative flex flex-col justify-between rounded-3xl border p-6 transition ${
                  isPopular
                    ? "border-[var(--primary)] bg-[var(--bg-elevated)] shadow-glow"
                    : "border-[var(--border)] bg-[var(--bg-elevated)]"
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="gold">Most popular</Badge>
                  </span>
                )}
                <div>
                  <p className="text-sm font-bold text-[var(--fg)]">{plan.name}</p>
                  <div className="mt-3">
                    {plan.slug === "free" ? (
                      <span className="text-3xl font-extrabold text-[var(--fg)]">Free</span>
                    ) : plan.slug === "lifetime" ? (
                      <>
                        <span className="text-3xl font-extrabold text-[var(--fg)]">
                          {formatKes(plan.priceLifetimeKes ?? 49000)}
                        </span>
                        <span className="ml-1 text-xs text-[var(--fg-muted)]">one-time</span>
                      </>
                    ) : (
                      <>
                        <span className="text-3xl font-extrabold text-[var(--fg)]">
                          {formatKes(plan.priceMonthlyKes)}
                        </span>
                        <span className="ml-1 text-xs text-[var(--fg-muted)]">/month</span>
                        <p className="mt-1 text-xs text-[var(--fg-subtle)]">
                          Annual: {formatKes(plan.priceAnnualKes)} (2 months free)
                        </p>
                      </>
                    )}
                  </div>

                  <ul className="mt-5 space-y-2 text-xs text-[var(--fg-muted)]">
                    <li>
                      ✓ Products: {plan.limits.products === null ? "Unlimited" : String(plan.limits.products)}
                    </li>
                    <li>
                      ✓ Images/product: {String(plan.limits.imagesPerProduct ?? 1)}
                    </li>
                    <li>
                      ✓ M-Pesa STK &amp; membership: {plan.features.stk ? "Included" : "Not on Free"}
                    </li>
                    <li>
                      ✓ Debts &amp; full reports: {plan.features.fullReports ? "Included" : "Not on Free"}
                    </li>
                    <li>
                      ✓ Staff: {plan.limits.staffTotal === null ? "Unlimited" : String(plan.limits.staffTotal)}
                    </li>
                    <li>
                      ✓ Branches: {plan.limits.branches === null ? "Unlimited" : String(plan.limits.branches)}
                    </li>
                  </ul>
                </div>

                <Link
                  href={`/register?plan=${plan.slug}`}
                  className={`mt-6 inline-flex h-10 items-center justify-center rounded-xl px-4 text-xs font-bold transition ${
                    isPopular
                      ? "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                      : "border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {plan.slug === "free" ? "Start free" : `Choose ${plan.name}`}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}