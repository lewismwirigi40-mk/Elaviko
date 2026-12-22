"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Switch } from "@/components/ui/Switch";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function MembershipSettingsPage() {
  const [enabled, setEnabled] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(5);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void api
      .get<{ ok: boolean; settings: { membership?: { enabled?: boolean; discountPercent?: number } } }>(
        "/api/stores/me",
      )
      .then((res) => {
        if (res.settings.membership) {
          setEnabled(Boolean(res.settings.membership.enabled));
          setDiscountPercent(Number(res.settings.membership.discountPercent ?? 5));
        }
      });
  }, []);

  const save = async () => {
    setBusy(true);
    setSaved(false);
    try {
      await api.patch("/api/stores/me/profile", {
        membershipEnabled: enabled,
        membershipDiscountPercent: discountPercent,
      });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Membership</h1>
      <p className="text-sm text-[var(--fg-muted)]">
        Members are recorded by name and phone. Members receive the owner discount automatically at checkout.
      </p>
      <Switch checked={enabled} onChange={setEnabled} label="Enable membership discount" />
      <Input
        label="Member discount (%)"
        type="number"
        min={0}
        max={100}
        value={discountPercent}
        onChange={(e) => setDiscountPercent(Number(e.target.value))}
      />
      {saved && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Membership settings saved.</p>}
      <Button loading={busy} onClick={() => void save()}>Save membership</Button>
    </div>
  );
}