"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post("/api/password-reset/request", { email });
      setSent(true);
    } catch (err) {
      if (err instanceof ApiClientError) setError(err.message);
      else setError("Could not send reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-[var(--fg)]">
          If that email is registered, a secure reset link is on its way.
        </p>
        <Link
          href="/login"
          className="inline-block text-sm font-semibold text-[var(--primary)] hover:underline"
        >
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label="Email address"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@business.co.ke"
      />
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" loading={loading}>
        Send reset link
      </Button>
      <p className="text-center text-xs text-[var(--fg-muted)]">
        <Link href="/login" className="text-[var(--primary)] hover:underline">
          Back to login
        </Link>
      </p>
    </form>
  );
}