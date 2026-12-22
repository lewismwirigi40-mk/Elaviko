"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export function SignedDownload({
  token,
  title,
}: {
  token: string;
  title?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ fileName: string; downloadsRemaining: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verify = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{
        ok: boolean;
        product: { fileName: string; title: string };
        downloadsRemaining: number;
      }>("/api/company-store/download/verify", { token });
      setResult({
        fileName: res.product.fileName,
        downloadsRemaining: res.downloadsRemaining,
      });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Link invalid or expired");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-center shadow-soft">
      <h1 className="text-xl font-extrabold text-[var(--fg)]">
        {title ?? "Your signed download"}
      </h1>
      <p className="mt-2 text-sm text-[var(--fg-muted)]">
        This link is signed and expiring. Click below to confirm your download.
      </p>
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
      {!result ? (
        <Button className="mt-5 w-full" loading={busy} onClick={() => void verify()}>
          Confirm download
        </Button>
      ) : (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-bold">File ready: {result.fileName}</p>
          <p className="mt-1 text-xs">
            Remaining downloads: {result.downloadsRemaining}
          </p>
        </div>
      )}
    </div>
  );
}