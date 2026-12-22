"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { TierEditor, type TierRow } from "@/components/admin/TierEditor";

export default function AdminTiersPage() {
  const [tiers, setTiers] = useState<TierRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; tiers: TierRow[] }>("/api/admin/tiers")
      .then((res) => setTiers(res.tiers));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Tiers &amp; Pricing</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          All charges editable in admin and stored in the database.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {tiers.map((t) => (
          <TierEditor key={t.slug} tier={t} onSaved={load} />
        ))}
      </div>
    </div>
  );
}