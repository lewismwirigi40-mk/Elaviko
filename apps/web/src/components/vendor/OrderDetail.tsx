"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { api, ApiClientError } from "@/lib/api";
import { formatKes, formatDateTime } from "@/lib/format";

export interface OrderDetailData {
  id: string;
  orderNumber: number;
  state: string;
  paid: boolean;
  customerName: string | null;
  customerPhone: string | null;
  fulfillmentMode: string;
  totalKes: number;
  subtotalKes: number;
  discountKes: number;
  deliveryFeeKes: number;
  notes: string | null;
  cancelReason: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    nameSnapshot: string;
    variantSnapshot: string | null;
    unitPriceKes: number;
    quantity: number;
  }>;
  payments: Array<{
    id: string;
    method: string;
    status: string;
    amountKes: number;
    accountReference: string | null;
  }>;
}

export function OrderDetail({
  order,
  onClose,
  onRefresh,
}: {
  order: OrderDetailData;
  onClose: () => void;
  onRefresh: () => void;
}) {
  const [cancelReason, setCancelReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recordCashPayment = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/payments/manual", {
        orderId: order.id,
        method: "cash",
        amountKes: order.totalKes,
        reference: `CASH-${order.orderNumber}`,
      });
      onRefresh();
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to record payment");
    } finally {
      setBusy(false);
    }
  };

  const cancelOrder = async () => {
    setError(null);
    if (cancelReason.trim().length < 2) {
      setError("Please enter a reason to cancel this order.");
      return;
    }
    setBusy(true);
    try {
      await api.post(`/api/orders/${order.id}/cancel`, { reason: cancelReason.trim() });
      onRefresh();
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Cancel failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Order #${order.orderNumber}`} size="lg">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={order.paid ? "success" : "warning"}>
            {order.paid ? "Paid" : "Unpaid"}
          </Badge>
          <Badge variant="neutral">{order.state}</Badge>
          <Badge variant="neutral">{order.fulfillmentMode}</Badge>
          <span className="text-xs text-[var(--fg-muted)]">{formatDateTime(order.createdAt)}</span>
        </div>

        <div className="text-sm">
          <p className="font-semibold text-[var(--fg)]">{order.customerName ?? "Guest"}</p>
          <p className="text-[var(--fg-muted)]">{order.customerPhone ?? "No phone"}</p>
          {order.notes && <p className="mt-1 text-xs text-[var(--fg-muted)]">Note: {order.notes}</p>}
          {order.cancelReason && (
            <p className="mt-1 text-xs text-[var(--danger)]">Cancelled: {order.cancelReason}</p>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border)]">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b border-[var(--border)] px-3 py-2 text-sm last:border-b-0">
              <span className="text-[var(--fg)]">
                {item.nameSnapshot}
                {item.variantSnapshot ? ` (${item.variantSnapshot})` : ""} × {item.quantity}
              </span>
              <span className="font-semibold text-[var(--fg)]">
                {formatKes(item.unitPriceKes * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-[var(--fg-muted)]">
            <span>Subtotal</span>
            <span>{formatKes(order.subtotalKes)}</span>
          </div>
          {order.discountKes > 0 && (
            <div className="flex justify-between text-[var(--fg-muted)]">
              <span>Member discount</span>
              <span>-{formatKes(order.discountKes)}</span>
            </div>
          )}
          {order.deliveryFeeKes > 0 && (
            <div className="flex justify-between text-[var(--fg-muted)]">
              <span>Delivery fee</span>
              <span>{formatKes(order.deliveryFeeKes)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold text-[var(--fg)]">
            <span>Total</span>
            <span>{formatKes(order.totalKes)}</span>
          </div>
        </div>

        {!order.paid && order.state !== "cancelled" && (
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" loading={busy} onClick={() => void recordCashPayment()}>
              Mark paid (cash {formatKes(order.totalKes)})
            </Button>
          </div>
        )}

        {order.state !== "cancelled" && order.state !== "closed" && (
          <div className="rounded-xl border border-[var(--border)] p-3">
            <p className="mb-2 text-xs font-semibold text-[var(--fg-muted)]">Cancel order</p>
            <div className="flex gap-2">
              <input
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Reason for cancellation (required)"
                className="h-9 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--fg)]"
              />
              <Button variant="danger" size="sm" loading={busy} onClick={() => void cancelOrder()}>
                Cancel order
              </Button>
            </div>
          </div>
        )}

        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      </div>
    </Modal>
  );
}