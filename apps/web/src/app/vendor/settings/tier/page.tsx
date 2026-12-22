"use client";

import { useEffect, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { formatKes } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface PlanRow {
  slug: string;
  name: string;
  priceMonthlyKes: number;
  priceAnnualKes: number;
  priceLifetimeKes: number | null;
}

interface BillingState {
  tierSlug: string;
  daysLeft: number;
  locked: boolean;
}

export default function TierSettingsPage() {
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [state, setState] = useState<BillingState | null>(null);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const [plansRes, stateRes] = await Promise.all([
      api.get<{ ok: boolean; plans: PlanRow[] }>("/api/billing/plans"),
      api.get<{ ok: boolean; state: BillingState }>("/api/billing/state"),
    ]);
    setPlans(plansRes.plans);
    setState(stateRes.state);
  };

  useEffect(() => {
    void load();
  }, []);

  const chooseFree = async () => {
    setBusySlug("free");
    setMessage(null);
    try {
      await api.post("/api/billing/choose-free");
      setMessage("Your store is now on the Free plan.");
      await load();
    } catch (err) {
      setMessage(err instanceof ApiClientError ? err.message : "Could not switch to Free");
    } finally {
      setBusySlug(null);
    }
  };

  const choosePlan = async (slug: string, cycle: "monthly" | "annual" | "lifetime") => {
    setBusySlug(slug);
    setMessage(null);
    try {
      const res = await api.post<{
        ok: boolean;
        activated?: boolean;
        checkoutRequestId?: string;
      }>("/api/billing/subscribe", {
        tierSlug: slug,
        billingCycle: cycle,
        method: "manual",
      });
      if (res.activated) {
        setMessage(`Activated ${slug} plan.`);
      }
      await load();
    } catch (err) {
      setMessage(err instanceof ApiClientError ? err.message : "Could not update plan");
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Tier &amp; billing</h1>
        {state && (
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Current plan: <Badge variant="primary">{state.tierSlug}</Badge>
            {state.tierSlug !== "free" && state.tierSlug !== "lifetime" && (
              <span className="ml-2">{state.daysLeft} day(s) remaining</span>
            )}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {plans.map((p) => (
          <div
            key={p.slug}
            className={`flex flex-col justify-between rounded-2xl border p-5 ${
              state?.tierSlug === p.slug
                ? "border-[var(--primary)] bg-[var(--primary)]/10"
                : "border-[var(--border)] bg-[var(--bg-elevated)]"
            }`}
          >
            <div>
              <p className="text-sm font-bold text-[var(--fg)]">{p.name}</p>
              <p className="mt-2 text-xl font-extrabold text-[var(--primary)]">
                {p.slug === "free"
                  ? "Free"
                  : p.slug === "lifetime"
                    ? formatKes(p.priceLifetimeKes ?? 49000)
                    : `${formatKes(p.priceMonthlyKes)}/mo`}
              </p>
              {p.slug === "basic" || p.slug === "premium" ? (
                <p className="mt-1 text-[11px] text-[var(--fg-subtle)]">
                  Annual: {formatKes(p.priceAnnualKes)}
                </p>
              ) : null}
            </div>
            <div className="mt-4">
              {p.slug === "free" ? (
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  loading={busySlug === "free"}
                  onClick={() => void chooseFree()}
                >
                  Choose Free
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="w-full"
                  loading={busySlug === p.slug}
                  onClick={() => void choosePlan(p.slug, p.slug === "lifetime" ? "lifetime" : "monthly")}
                >
                  Choose {p.name}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {message && (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 text-sm text-[var(--fg)]">
          {message}
        </p>
      )}
    </div>
  );
}