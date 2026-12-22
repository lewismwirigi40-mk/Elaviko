"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function SocialsSettingsPage() {
  const [form, setForm] = useState({ instagram: "", facebook: "", tiktok: "", x: "" });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void api
      .get<{ ok: boolean; settings: { socials?: typeof form } }>("/api/stores/me")
      .then((res) => {
        if (res.settings.socials) setForm(res.settings.socials);
      });
  }, []);

  const save = async () => {
    setBusy(true);
    setSaved(false);
    try {
      await api.put("/api/stores/me/socials", {
        instagram: form.instagram || undefined,
        facebook: form.facebook || undefined,
        tiktok: form.tiktok || undefined,
        x: form.x || undefined,
      });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Social links</h1>
      <Input label="Instagram URL" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
      <Input label="Facebook URL" value={form.facebook} onChange={(e) => setForm({ ...form, facebook: e.target.value })} />
      <Input label="TikTok URL" value={form.tiktok} onChange={(e) => setForm({ ...form, tiktok: e.target.value })} />
      <Input label="X (Twitter) URL" value={form.x} onChange={(e) => setForm({ ...form, x: e.target.value })} />
      {saved && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Social links saved.</p>}
      <Button loading={busy} onClick={() => void save()}>Save socials</Button>
    </div>
  );
}