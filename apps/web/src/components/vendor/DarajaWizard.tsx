"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export interface DarajaInitial {
  enabled: boolean;
  environment: "sandbox" | "production";
  shortcode: string;
}

export function DarajaWizard({
  initial,
  onSaved,
}: {
  initial?: DarajaInitial;
  onSaved: () => void;
}) {
  const [step, setStep] = useState(1);
  const [enabled, setEnabled] = useState(initial?.enabled ?? false);
  const [environment, setEnvironment] = useState<"sandbox" | "production">(
    initial?.environment ?? "sandbox",
  );
  const [consumerKey, setConsumerKey] = useState("");
  const [consumerSecret, setConsumerSecret] = useState("");
  const [shortcode, setShortcode] = useState(initial?.shortcode ?? "");
  const [passkey, setPasskey] = useState("");
  const [callbackUrl, setCallbackUrl] = useState(
    `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5688"}/api/payments/mpesa/callback`,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.put("/api/stores/me/daraja", {
        enabled,
        environment,
        consumerKey,
        consumerSecret,
        shortcode,
        passkey,
        callbackUrl,
      });
      onSaved();
      setStep(3);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save Daraja settings");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
              step >= n ? "bg-[var(--primary)] text-[var(--primary-fg)]" : "bg-[var(--bg-subtle)] text-[var(--fg-muted)]"
            }`}
          >
            {n}
          </span>
        ))}
        <span className="text-sm font-semibold text-[var(--fg)]">
          {step === 1 && "Enable M-Pesa STK"}
          {step === 2 && "Daraja credentials"}
          {step === 3 && "Connected"}
        </span>
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <p className="text-sm text-[var(--fg-muted)]">
            Connect your own Safaricom Daraja credentials so customer payments go directly to your M-Pesa shortcode. Elaviko takes zero commission.
          </p>
          <Switch checked={enabled} onChange={setEnabled} label="Enable M-Pesa STK on my storefront" />
          <Select
            label="Environment"
            value={environment}
            onChange={(e) => setEnvironment(e.target.value as "sandbox" | "production")}
            options={[
              { value: "sandbox", label: "Sandbox (testing)" },
              { value: "production", label: "Production (live)" },
            ]}
          />
          <div className="flex justify-end">
            <Button onClick={() => setStep(2)}>Next</Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <Input label="Consumer Key" required value={consumerKey} onChange={(e) => setConsumerKey(e.target.value)} />
          <Input label="Consumer Secret" required value={consumerSecret} onChange={(e) => setConsumerSecret(e.target.value)} />
          <Input label="Shortcode" required value={shortcode} onChange={(e) => setShortcode(e.target.value)} />
          <Input label="Passkey" required value={passkey} onChange={(e) => setPasskey(e.target.value)} />
          <Input label="Callback URL" required value={callbackUrl} onChange={(e) => setCallbackUrl(e.target.value)} />
          {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
          <div className="flex justify-between">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button loading={busy} onClick={() => void save()}>
              Save & connect
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
            Daraja settings saved. Storefront checkout will now offer M-Pesa STK push.
          </p>
          <Button variant="secondary" onClick={() => setStep(2)}>
            Update credentials
          </Button>
        </div>
      )}
    </div>
  );
}