"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { buildWhatsappUrl } from "@/lib/format";

export default function WhatsappSettingsPage() {
  const [number, setNumber] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void api
      .get<{ ok: boolean; settings: { contact?: { whatsappNumber?: string } } }>("/api/stores/me")
      .then((res) => {
        if (res.settings.contact?.whatsappNumber) setNumber(res.settings.contact.whatsappNumber);
      });
  }, []);

  const save = async () => {
    setBusy(true);
    setSaved(false);
    try {
      await api.put("/api/stores/me/contact", { whatsappNumber: number || undefined });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">WhatsApp button number</h1>
      <p className="text-sm text-[var(--fg-muted)]">
        Each vendor sets their own WhatsApp button number. Customers see this button on your storefront footer and floating chat.
      </p>
      <Input
        label="Your WhatsApp number"
        value={number}
        onChange={(e) => setNumber(e.target.value)}
        placeholder="+254712345678"
      />
      {number && (
        <a
          href={buildWhatsappUrl(number, "Hi, I have a question")}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-[var(--primary)] hover:underline"
        >
          Preview wa.me link ↗
        </a>
      )}
      {saved && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">WhatsApp number saved.</p>}
      <Button loading={busy} onClick={() => void save()}>Save number</Button>
    </div>
  );
}