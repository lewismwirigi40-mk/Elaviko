"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatKes, formatDateTime } from "@/lib/format";

interface BillingOverview {
  subscriptions: Array<{
    id: string;
    tierSlug: string;
    billingCycle: string;
    amountKes: number;
    startsAt: string;
    store?: { name: string; slug: string } | null;
  }>;
  pendingStk: Array<{
    id: string;
    amountKes: number;
    phone: string | null;
    accountReference: string | null;
    createdAt: string;
  }>;
}

export default function AdminBillingPage() {
  const [data, setData] = useState<BillingOverview | null>(null);

  useEffect(() => {
    void api
      .get<{ ok: boolean } & BillingOverview>("/api/admin/billing")
      .then((res) => setData(res));
  }, []);

  if (!data) return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading billing...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Billing</h1>

      <Card>
        <h2 className="text-base font-bold text-[var(--fg)]">Pending platform STK payments</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {data.pendingStk.map((p) => (
            <li key={p.id} className="flex justify-between">
              <span className="text-[var(--fg-muted)]">
                {p.phone ?? "—"} · {p.accountReference ?? ""} · {formatDateTime(p.createdAt)}
              </span>
              <span className="font-bold text-[var(--fg)]">{formatKes(p.amountKes)}</span>
            </li>
          ))}
          {data.pendingStk.length === 0 && (
            <li className="text-xs text-[var(--fg-muted)]">No pending STK payments.</li>
          )}
        </ul>
      </Card>

      <Card>
        <h2 className="text-base font-bold text-[var(--fg)]">Recent subscriptions</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {data.subscriptions.map((s) => (
            <li key={s.id} className="flex justify-between">
              <span>
                {s.store?.name ?? "—"} · <Badge variant="primary">{s.tierSlug}</Badge> ({s.billingCycle})
              </span>
              <span className="font-semibold">{formatKes(s.amountKes)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}