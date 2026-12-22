"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ManualEditor, type AdminManualRow } from "@/components/admin/ManualEditor";

export default function AdminManualsPage() {
  const [manuals, setManuals] = useState<AdminManualRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; manuals: AdminManualRow[] }>("/api/admin/manuals")
      .then((res) => setManuals(res.manuals));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Manuals</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Markdown chapters scoped by business type and tier. Publishing can notify affected vendors.
        </p>
      </div>
      <ManualEditor manuals={manuals} onRefresh={load} />
    </div>
  );
}