"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ReferralQueue, type ReferralFlagRow } from "@/components/admin/ReferralQueue";

export default function AdminReferralsPage() {
  const [flags, setFlags] = useState<ReferralFlagRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; flags: ReferralFlagRow[] }>("/api/admin/referrals/flags")
      .then((res) => setFlags(res.flags));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Referral flagged queue</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Accounts matching two or more signals (phone, business name, M-Pesa number, device, IP, email) are flagged for review.
        </p>
      </div>
      <ReferralQueue flags={flags} onRefresh={load} />
    </div>
  );
}