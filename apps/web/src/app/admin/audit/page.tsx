"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { AuditTable, type AuditRow } from "@/components/admin/AuditTable";

export default function AdminAuditPage() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [actionFilter, setActionFilter] = useState("");

  const load = () => {
    const qs = new URLSearchParams({ pageSize: "100" });
    if (actionFilter.trim()) qs.set("action", actionFilter.trim());
    void api
      .get<{ ok: boolean; items: AuditRow[] }>(`/api/admin/audit?${qs.toString()}`)
      .then((res) => setRows(res.items));
  };

  useEffect(() => {
    load();
  }, [actionFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Audit log</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Every money action, vendor override, referral review, and impersonation is logged with actor, time, before and after.
        </p>
      </div>
      <input
        value={actionFilter}
        onChange={(e) => setActionFilter(e.target.value)}
        placeholder="Filter by action (e.g. order.transition, admin.vendor.lock)"
        className="h-10 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--fg)]"
      />
      <AuditTable rows={rows} />
    </div>
  );
}