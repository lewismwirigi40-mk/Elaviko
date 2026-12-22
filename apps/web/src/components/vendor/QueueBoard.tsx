"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export interface QueueTicketRow {
  id: string;
  ticketNumber: number;
  customerName: string;
  customerPhone: string;
  status: string;
  serviceProduct?: { name: string } | null;
}

export function QueueBoard({
  tickets,
  onRefresh,
}: {
  tickets: QueueTicketRow[];
  onRefresh: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const setStatus = async (id: string, status: string) => {
    setBusy(id);
    try {
      await api.patch(`/api/queue/${id}/status`, { status });
      onRefresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3">
      {tickets.length === 0 && (
        <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
          No customers in the queue right now.
        </p>
      )}
      {tickets.map((t) => (
        <div
          key={t.id}
          className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)] text-sm font-bold text-[var(--primary-fg)]">
              #{t.ticketNumber}
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">{t.customerName}</p>
              <p className="text-xs text-[var(--fg-muted)]">
                {t.customerPhone}
                {t.serviceProduct?.name ? ` · ${t.serviceProduct.name}` : ""}
              </p>
            </div>
            <Badge variant={t.status === "waiting" ? "warning" : "primary"}>{t.status}</Badge>
          </div>
          <div className="flex gap-2">
            {t.status === "waiting" && (
              <Button size="sm" loading={busy === t.id} onClick={() => void setStatus(t.id, "called")}>
                Call
              </Button>
            )}
            {t.status === "called" && (
              <Button size="sm" loading={busy === t.id} onClick={() => void setStatus(t.id, "in_service")}>
                Start
              </Button>
            )}
            {t.status === "in_service" && (
              <Button size="sm" loading={busy === t.id} onClick={() => void setStatus(t.id, "completed")}>
                Complete
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}