"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export interface AdsData {
  adsenseClientId: string | null;
  adsenseSlotId: string | null;
  customSnippet: string | null;
  isEnabled: boolean;
}

export function AdsEditor({ ads, onSaved }: { ads: AdsData; onSaved: () => void }) {
  const [form, setForm] = useState({
    adsenseClientId: ads.adsenseClientId ?? "",
    adsenseSlotId: ads.adsenseSlotId ?? "",
    customSnippet: ads.customSnippet ?? "",
    isEnabled: ads.isEnabled,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.put("/api/admin/ads", form);
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
      <div>
        <h3 className="text-base font-bold text-[var(--fg)]">AdSense / Ad Manager</h3>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">
          Shown only in a small section of the public home page. Admin-editable, never on vendor storefronts.
        </p>
      </div>
      <Switch checked={form.isEnabled} onChange={(v) => setForm({ ...form, isEnabled: v })} label="Enable ads on homepage" />
      <Input label="AdSense client ID" value={form.adsenseClientId} onChange={(e) => setForm({ ...form, adsenseClientId: e.target.value })} placeholder="ca-pub-..." />
      <Input label="Ad slot ID" value={form.adsenseSlotId} onChange={(e) => setForm({ ...form, adsenseSlotId: e.target.value })} />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Custom snippet (optional)</label>
        <textarea
          rows={3}
          value={form.customSnippet}
          onChange={(e) => setForm({ ...form, customSnippet: e.target.value })}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-xs text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
      </div>
      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      <div className="flex justify-end">
        <Button loading={busy} onClick={() => void save()}>Save ads</Button>
      </div>
    </div>
  );
}