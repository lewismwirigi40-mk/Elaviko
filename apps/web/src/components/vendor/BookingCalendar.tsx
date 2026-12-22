"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

export interface BookingRow {
  id: string;
  customerName: string;
  customerPhone: string;
  startsAt: string;
  durationMinutes: number;
  status: string;
  depositKes: number;
  serviceProduct?: { name: string } | null;
}

export function BookingCalendar({
  bookings,
  onRefresh,
}: {
  bookings: BookingRow[];
  onRefresh: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);

  const updateStatus = async (id: string, status: string) => {
    setBusyId(id);
    try {
      await api.patch(`/api/bookings/${id}/status`, { status });
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-3">
      {bookings.length === 0 && (
        <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
          No bookings yet. Share your storefront link so customers can book services.
        </p>
      )}
      {bookings.map((b) => (
        <div
          key={b.id}
          className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[var(--fg)]">{b.customerName}</span>
              <Badge
                variant={
                  b.status === "completed"
                    ? "success"
                    : b.status === "cancelled" || b.status === "no_show"
                      ? "danger"
                      : "primary"
                }
              >
                {b.status}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              {b.serviceProduct?.name ?? "Service"} · {formatDateTime(b.startsAt)} · {b.durationMinutes} min
            </p>
            <p className="text-xs text-[var(--fg-muted)]">
              {b.customerPhone} {b.depositKes > 0 ? `· Deposit KES ${b.depositKes}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {b.status === "pending" && (
              <Button size="sm" loading={busyId === b.id} onClick={() => void updateStatus(b.id, "confirmed")}>
                Confirm
              </Button>
            )}
            {b.status === "confirmed" && (
              <Button size="sm" loading={busyId === b.id} onClick={() => void updateStatus(b.id, "arrived")}>
                Arrived
              </Button>
            )}
            {b.status === "arrived" && (
              <Button size="sm" loading={busyId === b.id} onClick={() => void updateStatus(b.id, "in_progress")}>
                Start
              </Button>
            )}
            {b.status === "in_progress" && (
              <Button size="sm" loading={busyId === b.id} onClick={() => void updateStatus(b.id, "completed")}>
                Complete
              </Button>
            )}
            {["pending", "confirmed"].includes(b.status) && (
              <Button
                size="sm"
                variant="secondary"
                loading={busyId === b.id}
                onClick={() => void updateStatus(b.id, "no_show")}
              >
                No-show
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}