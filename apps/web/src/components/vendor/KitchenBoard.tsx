"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

export interface KitchenOrder {
  id: string;
  orderNumber: number;
  state: string;
  tableNumber: number | null;
  customerName: string | null;
  createdAt: string;
  items: Array<{ id: string; nameSnapshot: string; quantity: number }>;
}

export interface KitchenBoardData {
  queued: KitchenOrder[];
  cooking: KitchenOrder[];
  ready: KitchenOrder[];
  served: KitchenOrder[];
}

export function KitchenBoard({
  board,
  onRefresh,
}: {
  board: KitchenBoardData;
  onRefresh: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const advance = async (orderId: string, stage: "queued" | "cooking" | "ready" | "served") => {
    setBusy(orderId);
    try {
      await api.post("/api/kitchen/advance", { orderId, stage });
      onRefresh();
    } finally {
      setBusy(null);
    }
  };

  const columns: Array<{
    key: keyof KitchenBoardData;
    label: string;
    next?: "cooking" | "ready" | "served";
    nextLabel?: string;
  }> = [
    { key: "queued", label: "Queued", next: "cooking", nextLabel: "Start cooking" },
    { key: "cooking", label: "Cooking", next: "ready", nextLabel: "Mark ready" },
    { key: "ready", label: "Ready", next: "served", nextLabel: "Served" },
    { key: "served", label: "Served" },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-4">
      {columns.map((col) => {
        const orders = board[col.key] ?? [];
        return (
          <div
            key={col.key}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--fg)]">{col.label}</span>
              <Badge variant="neutral">{orders.length}</Badge>
            </div>
            <div className="space-y-2">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--fg)]">
                      #{o.orderNumber} {o.tableNumber ? `· Table ${o.tableNumber}` : ""}
                    </span>
                    <span className="text-[10px] text-[var(--fg-subtle)]">
                      {formatDateTime(o.createdAt)}
                    </span>
                  </div>
                  <ul className="mt-1.5 space-y-0.5 text-xs text-[var(--fg-muted)]">
                    {o.items.map((it) => (
                      <li key={it.id}>
                        {it.quantity}× {it.nameSnapshot}
                      </li>
                    ))}
                  </ul>
                  {col.next && (
                    <div className="mt-2 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={busy === o.id}
                        onClick={() => void advance(o.id, col.next!)}
                      >
                        {col.nextLabel}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
              {orders.length === 0 && (
                <p className="py-6 text-center text-xs text-[var(--fg-subtle)]">Empty</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}