"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { CopyLinkButton } from "@/components/storefront/CopyLinkButton";

interface ReferralDashboard {
  referralCode: string | null;
  countedReferrals: number;
  rewards: Array<{ id: string; milestone: number; freeDays: number; appliedAt: string }>;
}

export default function ReferralsSettingsPage() {
  const [data, setData] = useState<ReferralDashboard | null>(null);

  useEffect(() => {
    void api
      .get<{ ok: boolean } & ReferralDashboard>("/api/referrals/me")
      .then((res) => setData(res));
  }, []);

  if (!data) return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading referrals...</p>;

  const signupUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/register?ref=${data.referralCode ?? ""}`
      : `/register?ref=${data.referralCode ?? ""}`;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Referrals</h1>
      <p className="text-sm text-[var(--fg-muted)]">
        Paying referrals: 3 gives 1 month free, 10 brings the total to 3 months, 25 brings it to 12 months. Premium doubles referral free days. Counts only after the referred store finishes grace and pays.
      </p>

      <Input label="Your referral code" readOnly value={data.referralCode ?? ""} />
      {data.referralCode && <CopyLinkButton url={signupUrl} label="Copy referral link" />}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
          Counted referrals
        </p>
        <p className="mt-1 text-3xl font-extrabold text-[var(--primary)]">
          {data.countedReferrals}
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-[var(--fg)]">Applied rewards</p>
        {data.rewards.length === 0 && (
          <p className="text-xs text-[var(--fg-muted)]">No milestone rewards yet.</p>
        )}
        {data.rewards.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-xs"
          >
            <span className="font-semibold text-[var(--fg)]">
              Milestone {r.milestone} referrals
            </span>
            <Badge variant="gold">+{r.freeDays} free days</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}