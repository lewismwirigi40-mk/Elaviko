"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export function BroadcastComposer({ onSent }: { onSent: () => void }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [audienceTier, setAudienceTier] = useState("");
  const [audienceBusinessType, setAudienceBusinessType] = useState("");
  const [sendInApp, setSendInApp] = useState(true);
  const [sendEmail, setSendEmail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentMessage(null);
    setBusy(true);
    try {
      const res = await api.post<{ ok: boolean; inAppCount: number; emailCount: number }>("/api/admin/broadcasts", {
        title,
        body,
        ctaLabel: ctaLabel || undefined,
        ctaUrl: ctaUrl || undefined,
        audienceTier: audienceTier || undefined,
        audienceBusinessType: audienceBusinessType || undefined,
        sendInApp,
        sendEmail,
      });
      setSentMessage(`Sent to ${res.inAppCount} store(s) in-app${res.emailCount > 0 ? ` and ${res.emailCount} email(s)` : ""}.`);
      setTitle("");
      setBody("");
      setCtaLabel("");
      setCtaUrl("");
      onSent();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Broadcast failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={send} className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
      <Input label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Message</label>
        <textarea
          rows={4}
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="CTA label (optional)" value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} />
        <Input label="CTA URL (optional)" value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} />
        <Select
          label="Audience tier"
          value={audienceTier}
          onChange={(e) => setAudienceTier(e.target.value)}
          placeholder="All tiers"
          options={[
            { value: "free", label: "Free" },
            { value: "basic", label: "Basic" },
            { value: "premium", label: "Premium" },
            { value: "lifetime", label: "Lifetime" },
          ]}
        />
        <Select
          label="Audience business type"
          value={audienceBusinessType}
          onChange={(e) => setAudienceBusinessType(e.target.value)}
          placeholder="All business types"
          options={[
            { value: "salon", label: "Salon / Barber" },
            { value: "hotel", label: "Hotel / Restaurant" },
            { value: "cosmetics", label: "Cosmetics / Beauty" },
            { value: "retail", label: "Retail / Wholesale" },
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-5">
        <Switch checked={sendInApp} onChange={setSendInApp} label="In-app + WebSocket + sound" />
        <Switch checked={sendEmail} onChange={setSendEmail} label="Also email owners" />
      </div>
      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      {sentMessage && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{sentMessage}</p>}
      <div className="flex justify-end">
        <Button type="submit" loading={busy}>Send broadcast</Button>
      </div>
    </form>
  );
}