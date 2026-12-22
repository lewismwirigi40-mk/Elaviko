"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { formatKes, formatDateTime } from "@/lib/format";

interface TrackOrder {
  id: string;
  orderNumber: number;
  state: string;
  paid: boolean;
  totalKes: number;
  customerName: string | null;
  createdAt: string;
  cancelReason: string | null;
  items: Array<{
    id: string;
    nameSnapshot: string;
    variantSnapshot: string | null;
    quantity: number;
    unitPriceKes: number;
  }>;
}

const STEPS = [
  "placed",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "paid",
];

export function OrderTracker({
  storeSlug,
  orderId,
}: {
  storeSlug: string;
  orderId: string;
}) {
  const [order, setOrder] = useState<TrackOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await api.get<{ ok: boolean; order: TrackOrder }>(
        `/api/storefront/${storeSlug}/track/${orderId}`,
      );
      setOrder(res.order);
    } catch {
      setError("Could not load order status.");
    }
  };

  useEffect(() => {
    void load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [storeSlug, orderId]);

  if (error) {
    return <p className="py-10 text-center text-sm text-[var(--danger)]">{error}</p>;
  }

  if (!order) {
    return <p className="py-10 text-center text-sm text-[var(--fg-muted)]">Loading order...</p>;
  }

  const currentIdx = STEPS.indexOf(order.state);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-extrabold text-[var(--fg)]">
            Order #{order.orderNumber}
          </h1>
          <div className="flex items-center gap-2">
            <Badge variant={order.paid ? "success" : "warning"}>
              {order.paid ? "Paid" : "Unpaid"}
            </Badge>
            <Badge variant="primary">{order.state.replaceAll("_", " ")}</Badge>
          </div>
        </div>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">
          {order.customerName ?? "Guest"} · {formatDateTime(order.createdAt)}
        </p>
        {order.cancelReason && (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            Cancelled: {order.cancelReason}
          </p>
        )}
      </div>

      {order.state !== "cancelled" && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            Progress
          </p>
          <ol className="space-y-3">
            {STEPS.map((step, idx) => {
              const reached = idx <= currentIdx;
              return (
                <li key={step} className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      reached
                        ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                        : "bg-[var(--bg-subtle)] text-[var(--fg-subtle)]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className={`text-sm capitalize ${
                      reached ? "font-semibold text-[var(--fg)]" : "text-[var(--fg-muted)]"
                    }`}
                  >
                    {step.replaceAll("_", " ")}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
          Items
        </p>
        <ul className="space-y-2 text-sm">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between">
              <span className="text-[var(--fg)]">
                {it.nameSnapshot}
                {it.variantSnapshot ? ` (${it.variantSnapshot})` : ""} × {it.quantity}
              </span>
              <span className="font-semibold text-[var(--fg)]">
                {formatKes(it.unitPriceKes * it.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-[var(--border)] pt-3 text-base font-bold text-[var(--fg)]">
          <span>Total</span>
          <span>{formatKes(order.totalKes)}</span>
        </div>
      </div>
    </div>
  );
}