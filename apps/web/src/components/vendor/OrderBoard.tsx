"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { formatKes, formatDateTime } from "@/lib/format";

export interface OrderRow {
  id: string;
  orderNumber: number;
  state: string;
  customerName: string | null;
  customerPhone: string | null;
  totalKes: number;
  paid: boolean;
  createdAt: string;
}

const COLUMNS: Array<{ state: string; label: string; badge: "neutral" | "primary" | "warning" | "success" | "danger" }> = [
  { state: "placed", label: "Placed", badge: "warning" },
  { state: "confirmed", label: "Confirmed", badge: "primary" },
  { state: "preparing", label: "Preparing", badge: "primary" },
  { state: "ready", label: "Ready", badge: "success" },
  { state: "out_for_delivery", label: "Out for delivery", badge: "primary" },
  { state: "delivered", label: "Delivered", badge: "success" },
  { state: "paid", label: "Paid", badge: "success" },
];

export function OrderBoard({
  orders,
  onSelect,
  onRefresh,
}: {
  orders: OrderRow[];
  onSelect: (order: OrderRow) => void;
  onRefresh: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);

  const moveNext = async (order: OrderRow) => {
    const flow = ["placed", "confirmed", "preparing", "ready", "delivered", "paid"];
    const idx = flow.indexOf(order.state);
    const next = flow[idx + 1];
    if (!next) return;
    setBusyId(order.id);
    try {
      await api.post(`/api/orders/${order.id}/transition`, { to: next });
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="grid gap-4 overflow-x-auto pb-2 lg:grid-cols-4">
      {COLUMNS.map((col) => {
        const items = orders.filter((o) => o.state === col.state);
        return (
          <div
            key={col.state}
            className="min-w-[240px] rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--fg)]">{col.label}</span>
              <Badge variant={col.badge}>{items.length}</Badge>
            </div>
            <div className="space-y-2">
              {items.map((order) => (
                <div
                  key={order.id}
                  onClick={() => onSelect(order)}
                  className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3 transition hover:shadow-soft"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--fg)]">
                      Order #{order.orderNumber}
                    </span>
                    <span className="text-xs font-semibold text-[var(--primary)]">
                      {formatKes(order.totalKes)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--fg-muted)]">
                    {order.customerName ?? "Guest"} · {order.customerPhone ?? ""}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--fg-subtle)]">
                    {formatDateTime(order.createdAt)}
                  </p>
                  {order.state !== "paid" && (
                    <div className="mt-2 flex justify-end">
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={busyId === order.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          void moveNext(order);
                        }}
                      >
                        Advance →
                      </Button>
                    </div>
                  )}
                </div>
              ))}
              {items.length === 0 && (
                <p className="py-6 text-center text-xs text-[var(--fg-subtle)]">No orders</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}