"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { DarajaWizard, type DarajaInitial } from "@/components/vendor/DarajaWizard";

export default function DarajaSettingsPage() {
  const [initial, setInitial] = useState<DarajaInitial | undefined>(undefined);

  useEffect(() => {
    void api
      .get<{ ok: boolean; settings: Record<string, unknown> }>("/api/stores/me")
      .then((res) => {
        const d = res.settings.daraja as Partial<DarajaInitial> | undefined;
        if (d) {
          setInitial({
            enabled: Boolean(d.enabled),
            environment: d.environment ?? "sandbox",
            shortcode: d.shortcode ?? "",
          });
        }
      });
  }, []);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">M-Pesa Daraja setup</h1>
      <p className="text-sm text-[var(--fg-muted)]">
        Customer payments go directly to your own shortcode with zero commission. Follow the wizard to enable M-Pesa STK push.
      </p>
      <DarajaWizard initial={initial} onSaved={() => {}} />
    </div>
  );
}