"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { formatKes } from "@/lib/format";
import type { CartItem } from "./CartDrawer";

export interface CheckoutStoreInfo {
  slug: string;
  name: string;
  businessType: string;
  stkEnabled: boolean;
  manualPaymentEnabled: boolean;
}

export function CheckoutForm({
  store,
  items,
  onSubmit,
}: {
  store: CheckoutStoreInfo;
  items: CartItem[];
  onSubmit: (payload: {
    customerName: string;
    customerPhone: string;
    fulfillmentMode: "dine_in" | "pickup" | "delivery";
    deliveryLocationText?: string;
    tableNumber?: number | null;
    paymentMethod: "stk" | "manual";
    notes?: string;
  }) => Promise<void>;
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fulfillmentMode, setFulfillmentMode] = useState<"dine_in" | "pickup" | "delivery">(
    store.businessType === "hotel" ? "dine_in" : "pickup",
  );
  const [deliveryLocationText, setDeliveryLocationText] = useState("");
  const [tableNumber, setTableNumber] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"stk" | "manual">(
    store.stkEnabled ? "stk" : "manual",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = items.reduce((sum, i) => sum + i.unitPriceKes * i.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSubmit({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        fulfillmentMode,
        deliveryLocationText: deliveryLocationText.trim() || undefined,
        tableNumber: tableNumber ? Number(tableNumber) : null,
        paymentMethod,
        notes: notes.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <h2 className="mb-4 text-base font-bold text-[var(--fg)]">Your details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Jane Wanjiku"
            />
            <Input
              label="Phone (M-Pesa / contact)"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="0712345678"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <h2 className="mb-4 text-base font-bold text-[var(--fg)]">How do you want it?</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {store.businessType === "hotel" && (
              <button
                type="button"
                onClick={() => setFulfillmentMode("dine_in")}
                className={`rounded-xl border p-3 text-left transition ${
                  fulfillmentMode === "dine_in"
                    ? "border-[var(--primary)] bg-[var(--primary)]/10"
                    : "border-[var(--border)]"
                }`}
              >
                <p className="text-sm font-semibold text-[var(--fg)]">Dine in</p>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">Eat at the venue</p>
              </button>
            )}
            <button
              type="button"
              onClick={() => setFulfillmentMode("pickup")}
              className={`rounded-xl border p-3 text-left transition ${
                fulfillmentMode === "pickup"
                  ? "border-[var(--primary)] bg-[var(--primary)]/10"
                  : "border-[var(--border)]"
              }`}
            >
              <p className="text-sm font-semibold text-[var(--fg)]">Pickup</p>
              <p className="mt-0.5 text-xs text-[var(--fg-muted)]">Collect at the shop</p>
            </button>
            <button
              type="button"
              onClick={() => setFulfillmentMode("delivery")}
              className={`rounded-xl border p-3 text-left transition ${
                fulfillmentMode === "delivery"
                  ? "border-[var(--primary)] bg-[var(--primary)]/10"
                  : "border-[var(--border)]"
              }`}
            >
              <p className="text-sm font-semibold text-[var(--fg)]">Delivery</p>
              <p className="mt-0.5 text-xs text-[var(--fg-muted)]">Bring to my location</p>
            </button>
          </div>

          {fulfillmentMode === "dine_in" && (
            <div className="mt-4">
              <Input
                label="Table number (optional)"
                type="number"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g. 4"
              />
            </div>
          )}

          {fulfillmentMode === "delivery" && (
            <div className="mt-4">
              <Input
                label="Delivery location"
                required
                value={deliveryLocationText}
                onChange={(e) => setDeliveryLocationText(e.target.value)}
                placeholder="Estate / street / landmark"
              />
            </div>
          )}

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">
              Order notes (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
              placeholder="Extra requests..."
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <h2 className="mb-4 text-base font-bold text-[var(--fg)]">Payment</h2>
          <div className="space-y-2">
            <button
              type="button"
              disabled={!store.stkEnabled}
              onClick={() => setPaymentMethod("stk")}
              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                paymentMethod === "stk"
                  ? "border-[var(--primary)] bg-[var(--primary)]/10"
                  : "border-[var(--border)]"
              } ${!store.stkEnabled ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">M-Pesa STK push</p>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  {store.stkEnabled
                    ? "Enter your M-Pesa PIN on your phone to complete payment."
                    : "Not configured by this store yet."}
                </p>
              </div>
              <span className="text-xs font-bold text-[var(--primary)]">M-PESA</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("manual")}
              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                paymentMethod === "manual"
                  ? "border-[var(--primary)] bg-[var(--primary)]/10"
                  : "border-[var(--border)]"
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">Manual payment instructions</p>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  Pay on pickup / delivery or follow store instructions.
                </p>
              </div>
              <span className="text-xs font-bold text-[var(--fg-muted)]">MANUAL</span>
            </button>
          </div>
        </div>
      </div>

      <aside className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 lg:sticky lg:top-20">
        <h2 className="mb-4 text-base font-bold text-[var(--fg)]">Order summary</h2>
        <ul className="space-y-2 text-sm">
          {items.map((it) => (
            <li key={`${it.productId}-${it.variantId ?? "base"}`} className="flex justify-between">
              <span className="text-[var(--fg-muted)]">
                {it.name}
                {it.variantName ? ` (${it.variantName})` : ""} × {it.quantity}
              </span>
              <span className="font-semibold text-[var(--fg)]">
                {formatKes(it.unitPriceKes * it.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-[var(--border)] pt-4">
          <div className="flex justify-between text-base font-bold text-[var(--fg)]">
            <span>Total</span>
            <span>{formatKes(total)}</span>
          </div>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            {store.name} · Guest checkout
          </p>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-200">
            {error}
          </p>
        )}

        <Button type="submit" className="mt-5 w-full" loading={busy}>
          {paymentMethod === "stk" ? "Send M-Pesa prompt" : "Place order"}
        </Button>
      </aside>
    </form>
  );
}