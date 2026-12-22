"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { formatKes } from "@/lib/format";

export default function AdminDashboardPage() {
  const [vendorsTotal, setVendorsTotal] = useState(0);
  const [pendingReferrals, setPendingReferrals] = useState(0);
  const [plansCount, setPlansCount] = useState(0);
  const [pendingAiQueue, setPendingAiQueue] = useState(0);

  useEffect(() => {
    async function load() {
      const [v, r, p, q] = await Promise.all([
        api.get<{ ok: boolean; total: number }>("/api/admin/vendors?pageSize=1"),
        api.get<{ ok: boolean; flags: Array<{ status: string }> }>("/api/admin/referrals/flags?status=pending"),
        api.get<{ ok: boolean; tiers: unknown[] }>("/api/admin/tiers"),
        api.get<{ ok: boolean; total: number }>("/api/admin/ai/queue?pageSize=1").catch(() => ({ total: 0 })),
      ]);
      setVendorsTotal(v.total);
      setPendingReferrals(r.flags.length);
      setPlansCount(p.tiers.length);
      setPendingAiQueue(q.total);
    }
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Admin Dashboard</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Platform overview. No AI or WhatsApp floating buttons on admin pages.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs text-[var(--fg-muted)]">Vendors</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--fg)]">{vendorsTotal}</p>
          <Link href="/admin/vendors" className="mt-2 inline-block text-xs font-semibold text-[var(--primary)] hover:underline">
            Manage vendors →
          </Link>
        </Card>
        <Card>
          <p className="text-xs text-[var(--fg-muted)]">Pending referral flags</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--primary)]">{pendingReferrals}</p>
          <Link href="/admin/referrals" className="mt-2 inline-block text-xs font-semibold text-[var(--primary)] hover:underline">
            Review queue →
          </Link>
        </Card>
        <Card>
          <p className="text-xs text-[var(--fg-muted)]">Configured plans</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--fg)]">{plansCount}</p>
          <Link href="/admin/tiers" className="mt-2 inline-block text-xs font-semibold text-[var(--primary)] hover:underline">
            Edit tiers &amp; prices →
          </Link>
        </Card>
        <Card>
          <p className="text-xs text-[var(--fg-muted)]">AI questions queued</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--fg)]">{pendingAiQueue}</p>
          <Link href="/admin/ai" className="mt-2 inline-block text-xs font-semibold text-[var(--primary)] hover:underline">
            Answer queue →
          </Link>
        </Card>
      </div>
    </div>
  );
}