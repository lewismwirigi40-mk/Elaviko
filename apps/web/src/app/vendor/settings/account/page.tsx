"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";

export default function AccountSettingsPage() {
  const [store, setStore] = useState<{
    id: string;
    name: string;
    slug: string;
    tierSlug: string;
    graceEndsAt: string;
    locationText: string | null;
  } | null>(null);

  useEffect(() => {
    void api
      .get<{
        ok: boolean;
        store: {
          id: string;
          name: string;
          slug: string;
          tierSlug: string;
          graceEndsAt: string;
          locationText: string | null;
        };
      }>("/api/stores/me")
      .then((res) => setStore(res.store));
  }, []);

  if (!store) return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading account...</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Account</h1>

      <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-sm">
        <p><span className="text-[var(--fg-muted)]">Store name:</span> <strong>{store.name}</strong></p>
        <p><span className="text-[var(--fg-muted)]">Store link:</span> /s/{store.slug}</p>
        <p><span className="text-[var(--fg-muted)]">Location:</span> {store.locationText ?? "—"}</p>
        <p>
          <span className="text-[var(--fg-muted)]">Plan:</span>{" "}
          <Badge variant="primary">{store.tierSlug}</Badge>
        </p>
        <p><span className="text-[var(--fg-muted)]">Trial / plan ends:</span> {formatDate(store.graceEndsAt)}</p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-sm text-[var(--fg-muted)]">
        <p className="font-semibold text-[var(--fg)]">Data ownership &amp; deletion</p>
        <p className="mt-1">
          Your business data is yours. Under the Kenya Data Protection Act you can request export or deletion by emailing{" "}
          <a href="mailto:meridiansmartos@gmail.com" className="font-semibold text-[var(--primary)] hover:underline">
            meridiansmartos@gmail.com
          </a>{" "}
          from your registered email address. Billing-lapsed data is frozen, never deleted automatically.
        </p>
      </div>
    </div>
  );
}