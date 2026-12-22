"use client";

import { useEffect, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function ContactSettingsPage() {
  const [form, setForm] = useState({
    phone: "",
    whatsappNumber: "",
    email: "",
    addressText: "",
    mapUrl: "",
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api
      .get<{ ok: boolean; settings: { contact?: typeof form | null } }>("/api/stores/me")
      .then((res) => {
        if (res.settings.contact) setForm(res.settings.contact);
      });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setBusy(true);
    try {
      await api.put("/api/stores/me/contact", {
        phone: form.phone || undefined,
        whatsappNumber: form.whatsappNumber || undefined,
        email: form.email || undefined,
        addressText: form.addressText || undefined,
        mapUrl: form.mapUrl || undefined,
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Contact details</h1>
      <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Input label="Address" value={form.addressText} onChange={(e) => setForm({ ...form, addressText: e.target.value })} />
      <Input label="Google Maps URL" value={form.mapUrl} onChange={(e) => setForm({ ...form, mapUrl: e.target.value })} />
      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      {saved && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Contact saved.</p>}
      <Button type="submit" loading={busy}>Save contact</Button>
    </form>
  );
}