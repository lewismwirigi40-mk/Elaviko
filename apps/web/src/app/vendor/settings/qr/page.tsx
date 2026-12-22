"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { QrPanel } from "@/components/vendor/QrPanel";

export default function QrSettingsPage() {
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [tier, setTier] = useState("free");
  const [tables, setTables] = useState<Array<{ id: string; label: string }>>([]);

  useEffect(() => {
    async function load() {
      const [storeRes, tablesRes] = await Promise.all([
        api.get<{ ok: boolean; store: { slug: string; name: string; tierSlug: string } }>(
          "/api/stores/me",
        ),
        api.get<{ ok: boolean; tables: Array<{ id: string; label: string }> }>("/api/tables").catch(() => ({
          ok: true,
          tables: [],
        })),
      ]);
      setSlug(storeRes.store.slug);
      setName(storeRes.store.name);
      setTier(storeRes.store.tierSlug);
      setTables(tablesRes.tables);
    }
    void load();
  }, []);

  if (!slug) return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading QR panel...</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">QR code &amp; store link</h1>
      <QrPanel
        storeSlug={slug}
        storeName={name}
        brandedAllowed={tier === "premium" || tier === "lifetime"}
        tables={tables}
      />
    </div>
  );
}