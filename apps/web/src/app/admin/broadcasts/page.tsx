"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { BroadcastComposer } from "@/components/admin/BroadcastComposer";
import { Card } from "@/components/ui/Card";
import { formatDateTime } from "@/lib/format";

interface BroadcastRow {
  id: string;
  title: string;
  body: string;
  sentAt: string | null;
  createdAt: string;
}

export default function AdminBroadcastsPage() {
  const [broadcasts, setBroadcasts] = useState<BroadcastRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; broadcasts: BroadcastRow[] }>("/api/admin/broadcasts")
      .then((res) => setBroadcasts(res.broadcasts));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Broadcasts</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Send real-time in-app notifications (with sound) and optional emails to selected vendor tiers or business types.
        </p>
      </div>

      <BroadcastComposer onSent={load} />

      <div className="space-y-2">
        {broadcasts.map((b) => (
          <Card key={b.id}>
            <div className="flex justify-between">
              <p className="text-sm font-bold text-[var(--fg)]">{b.title}</p>
              <span className="text-xs text-[var(--fg-subtle)]">
                {b.sentAt ? formatDateTime(b.sentAt) : "Draft"}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">{b.body}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}