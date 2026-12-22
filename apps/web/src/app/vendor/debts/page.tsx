"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { DebtList, type DebtRow } from "@/components/vendor/DebtList";
import { Badge } from "@/components/ui/Badge";
import { formatKes } from "@/lib/format";

interface AgingBucket {
  current: number;
  days1to7: number;
  days8to30: number;
  days31plus: number;
}

export default function VendorDebtsPage() {
  const [debts, setDebts] = useState<DebtRow[]>([]);
  const [aging, setAging] = useState<AgingBucket | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; items: DebtRow[]; aging: AgingBucket }>(
        "/api/debts?status=all&pageSize=100",
      )
      .then((res) => {
        setDebts(res.items);
        setAging(res.aging);
      });
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Debts</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Record customer debts, clear partial payments, and track aging.
        </p>
      </div>

      {aging && (
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <p className="text-xs text-[var(--fg-muted)]">Current</p>
            <p className="mt-1 text-lg font-bold text-[var(--fg)]">{formatKes(aging.current)}</p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <p className="text-xs text-[var(--fg-muted)]">1–7 days</p>
            <p className="mt-1 text-lg font-bold text-[var(--fg)]">{formatKes(aging.days1to7)}</p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <p className="text-xs text-[var(--fg-muted)]">8–30 days</p>
            <p className="mt-1 text-lg font-bold text-[var(--fg)]">{formatKes(aging.days8to30)}</p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <p className="text-xs text-[var(--fg-muted)]">31+ days</p>
            <p className="mt-1 text-lg font-bold text-[var(--danger)]">{formatKes(aging.days31plus)}</p>
          </div>
        </div>
      )}

      <DebtList debts={debts} onRefresh={load} />
    </div>
  );
}