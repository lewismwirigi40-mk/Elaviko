"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export interface TierRow {
  slug: string;
  name: string;
  priceMonthlyKes: number;
  priceAnnualKes: number;
  priceLifetimeKes: number | null;
  annualFreeMonths: number;
  limits: Record<string, unknown>;
  features: Record<string, boolean>;
  isActive: boolean;
  sortOrder: number;
}

export function TierEditor({
  tier,
  onSaved,
}: {
  tier: TierRow;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: tier.name,
    priceMonthlyKes: tier.priceMonthlyKes,
    priceAnnualKes: tier.priceAnnualKes,
    priceLifetimeKes: tier.priceLifetimeKes ?? 0,
    isActive: tier.isActive,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.put("/api/admin/tiers", {
        slug: tier.slug,
        name: form.name,
        priceMonthlyKes: Number(form.priceMonthlyKes),
        priceAnnualKes: Number(form.priceAnnualKes),
        priceLifetimeKes: form.priceLifetimeKes ? Number(form.priceLifetimeKes) : null,
        annualFreeMonths: tier.annualFreeMonths,
        limits: tier.limits,
        perTypeLimits: {},
        features: tier.features,
        isActive: form.isActive,
        sortOrder: tier.sortOrder,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[var(--fg)]">{tier.name}</h3>
        <span className="text-xs font-mono text-[var(--fg-muted)]">{tier.slug}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Display name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Input
          label="Monthly (KES)"
          type="number"
          value={form.priceMonthlyKes}
          onChange={(e) => setForm({ ...form, priceMonthlyKes: Number(e.target.value) })}
        />
        <Input
          label="Annual (KES)"
          type="number"
          value={form.priceAnnualKes}
          onChange={(e) => setForm({ ...form, priceAnnualKes: Number(e.target.value) })}
        />
        <Input
          label="Lifetime (KES, 0 = none)"
          type="number"
          value={form.priceLifetimeKes}
          onChange={(e) => setForm({ ...form, priceLifetimeKes: Number(e.target.value) })}
        />
      </div>
      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      <div className="flex justify-end">
        <Button size="sm" loading={busy} onClick={() => void save()}>
          Save tier
        </Button>
      </div>
    </div>
  );
}