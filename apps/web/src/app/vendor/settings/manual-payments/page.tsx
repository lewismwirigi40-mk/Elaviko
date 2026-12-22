"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";

export default function ManualPaymentsSettingsPage() {
  const [form, setForm] = useState({
    enabled: true,
    instructions: "",
    paybillOrTill: "",
    accountName: "",
    accountNumber: "",
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void api
      .get<{ ok: boolean; settings: { manual_payment?: typeof form } }>("/api/stores/me")
      .then((res) => {
        if (res.settings.manual_payment) setForm(res.settings.manual_payment);
      });
  }, []);

  const save = async () => {
    setBusy(true);
    setSaved(false);
    try {
      await api.put("/api/stores/me/manual-payments", form);
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Manual payment instructions</h1>
      <Switch
        checked={form.enabled}
        onChange={(v) => setForm({ ...form, enabled: v })}
        label="Show manual payment instructions at checkout"
      />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Instructions</label>
        <textarea
          rows={4}
          value={form.instructions}
          onChange={(e) => setForm({ ...form, instructions: e.target.value })}
          placeholder="Send payment to M-Pesa number..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
      </div>
      <Input label="Paybill / Till" value={form.paybillOrTill} onChange={(e) => setForm({ ...form, paybillOrTill: e.target.value })} />
      <Input label="Account name" value={form.accountName} onChange={(e) => setForm({ ...form, accountName: e.target.value })} />
      <Input label="Account number" value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} />
      {saved && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Manual payment instructions saved.</p>}
      <Button loading={busy} onClick={() => void save()}>Save instructions</Button>
    </div>
  );
}