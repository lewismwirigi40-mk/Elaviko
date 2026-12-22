"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export interface HomepageData {
  id: string;
  heroEyebrow: string | null;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string | null;
  secondaryCtaUrl: string | null;
  trustBadges: string[];
  counters: Array<{ label: string; value: string }>;
}

export function HomepageEditor({
  homepage,
  onSaved,
}: {
  homepage: HomepageData;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    heroEyebrow: homepage.heroEyebrow ?? "",
    heroHeadline: homepage.heroHeadline,
    heroSubheadline: homepage.heroSubheadline,
    primaryCtaLabel: homepage.primaryCtaLabel,
    primaryCtaUrl: homepage.primaryCtaUrl,
    secondaryCtaLabel: homepage.secondaryCtaLabel ?? "",
    secondaryCtaUrl: homepage.secondaryCtaUrl ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.put("/api/admin/homepage", {
        ...form,
        trustBadges: homepage.trustBadges,
        counters: homepage.counters,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
      <Input label="Hero eyebrow" value={form.heroEyebrow} onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })} />
      <Input label="Hero headline" value={form.heroHeadline} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Hero subheadline</label>
        <textarea
          rows={3}
          value={form.heroSubheadline}
          onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="Primary CTA label" value={form.primaryCtaLabel} onChange={(e) => setForm({ ...form, primaryCtaLabel: e.target.value })} />
        <Input label="Primary CTA URL" value={form.primaryCtaUrl} onChange={(e) => setForm({ ...form, primaryCtaUrl: e.target.value })} />
        <Input label="Secondary CTA label" value={form.secondaryCtaLabel} onChange={(e) => setForm({ ...form, secondaryCtaLabel: e.target.value })} />
        <Input label="Secondary CTA URL" value={form.secondaryCtaUrl} onChange={(e) => setForm({ ...form, secondaryCtaUrl: e.target.value })} />
      </div>
      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      <div className="flex justify-end">
        <Button loading={busy} onClick={() => void save()}>
          Save homepage
        </Button>
      </div>
    </div>
  );
}