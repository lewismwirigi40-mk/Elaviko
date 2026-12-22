"use client";

import { useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

function getDeviceId(): string {
  if (typeof window === "undefined") return "server";
  let id = localStorage.getItem("elaviko_device_id");
  if (!id) {
    id = `dev-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem("elaviko_device_id", id);
  }
  return id;
}

export default function PasswordSettingsPage() {
  const [currentEmail, setCurrentEmail] = useState("");
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  const savePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    try {
      await api.post("/api/auth/pin/setup", { pin, deviceId: getDeviceId() });
      setPinMsg("PIN set for this trusted device.");
    } catch (err) {
      setPinMsg(err instanceof ApiClientError ? err.message : "Could not set PIN");
    }
  };

  const sendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMsg(null);
    try {
      await api.post("/api/password-reset/request", { email: currentEmail });
      setResetMsg("If that email matches your account, a reset link has been sent.");
    } catch (err) {
      setResetMsg(err instanceof ApiClientError ? err.message : "Could not request reset");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Password &amp; PIN</h1>

      <form onSubmit={savePin} className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <h2 className="text-base font-bold text-[var(--fg)]">Trusted-device PIN unlock</h2>
        <p className="text-xs text-[var(--fg-muted)]">
          Set a 4–6 digit PIN to unlock faster on this device.
        </p>
        <Input
          label="PIN"
          type="password"
          inputMode="numeric"
          minLength={4}
          maxLength={6}
          required
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
        />
        {pinMsg && <p className="text-xs font-medium text-[var(--fg-muted)]">{pinMsg}</p>}
        <Button type="submit" size="sm">Set PIN</Button>
      </form>

      <form onSubmit={sendReset} className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <h2 className="text-base font-bold text-[var(--fg)]">Change password</h2>
        <p className="text-xs text-[var(--fg-muted)]">
          We will email a secure reset link via Gmail SMTP.
        </p>
        <Input
          label="Account email"
          type="email"
          required
          value={currentEmail}
          onChange={(e) => setCurrentEmail(e.target.value)}
        />
        {resetMsg && <p className="text-xs font-medium text-[var(--fg-muted)]">{resetMsg}</p>}
        <Button type="submit" variant="secondary" size="sm">Send reset link</Button>
      </form>
    </div>
  );
}