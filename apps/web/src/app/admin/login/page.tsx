"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiClientError } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ ok: boolean; totpRequired: boolean }>(
        "/api/admin/auth/login",
        { email, password },
      );
      if (res.totpRequired) {
        router.push("/admin/totp");
      } else {
        router.push("/admin");
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Invalid admin credentials");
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
        <h1 className="text-xl font-extrabold text-[var(--fg)]">Elaviko Admin</h1>
        <p className="text-xs text-[var(--fg-muted)]">
          Hidden path · email + password + authenticator code required.
        </p>
        <Input
          label="Admin email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
        <Button type="submit" className="w-full" loading={busy}>
          Continue
        </Button>
      </form>
    </div>
  );
}