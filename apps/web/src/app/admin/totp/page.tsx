"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiClientError } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function AdminTotpPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/admin/auth/totp", { totpCode: code });
      router.push("/admin");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Invalid authenticator code");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-soft"
      >
        <h1 className="text-xl font-extrabold text-[var(--fg)]">Authenticator code</h1>
        <p className="text-xs text-[var(--fg-muted)]">
          Enter the 6-digit code from Google Authenticator.
        </p>
        <Input
          label="6-digit code"
          inputMode="numeric"
          minLength={6}
          maxLength={6}
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        />
        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
        <Button type="submit" className="w-full" loading={busy}>
          Verify
        </Button>
      </form>
    </div>
  );
}