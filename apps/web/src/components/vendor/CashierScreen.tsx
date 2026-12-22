"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";
import { formatKes } from "@/lib/format";

export interface CashierProduct {
  id: string;
  name: string;
  priceKes: number;
  stockQty: number;
}

interface CartLine {
  product: CashierProduct;
  quantity: number;
}

export function CashierScreen({ products }: { products: CashierProduct[] }) {
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<{ id: string; orderNumber: number; totalKes: number } | null>(null);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const addToCart = (product: CashierProduct) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const total = cart.reduce((sum, c) => sum + c.product.priceKes * c.quantity, 0);

  const checkout = async () => {
    setError(null);
    if (cart.length === 0) {
      setError("Add at least one product to the cart.");
      return;
    }
    setBusy(true);
    try {
      const orderRes = await api.post<{
        ok: boolean;
        order: { id: string; orderNumber: number; totalKes: number };
      }>("/api/orders", {
        items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
        fulfillmentMode: "pickup",
        customerName: customerName.trim() || "Walk-in",
        customerPhone: customerPhone.trim() || "0700000000",
        paymentMethod: "cash",
      });

      await api.post("/api/payments/manual", {
        orderId: orderRes.order.id,
        method: "cash",
        amountKes: orderRes.order.totalKes,
        reference: `CASH-${orderRes.order.orderNumber}`,
      });

      setLastOrder(orderRes.order);
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          {filtered.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => addToCart(p)}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-left transition hover:shadow-soft"
            >
              <p className="text-sm font-semibold text-[var(--fg)]">{p.name}</p>
              <p className="mt-1 text-xs font-medium text-[var(--primary)]">{formatKes(p.priceKes)}</p>
              <p className="mt-1 text-[10px] text-[var(--fg-subtle)]">Stock: {p.stockQty}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 space-y-4">
        <h2 className="text-base font-semibold text-[var(--fg)]">Cart</h2>
        {cart.length === 0 ? (
          <p className="text-xs text-[var(--fg-muted)]">Tap products to add them.</p>
        ) : (
          <ul className="space-y-2">
            {cart.map((c) => (
              <li key={c.product.id} className="flex justify-between text-sm">
                <span className="text-[var(--fg)]">
                  {c.product.name} × {c.quantity}
                </span>
                <span className="font-semibold text-[var(--fg)]">
                  {formatKes(c.product.priceKes * c.quantity)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="space-y-2">
          <Input
            label="Customer name (optional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <Input
            label="Customer phone (optional)"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="07..."
          />
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-base font-bold text-[var(--fg)]">
          <span>Total</span>
          <span>{formatKes(total)}</span>
        </div>

        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
        <Button className="w-full" loading={busy} onClick={() => void checkout()}>
          Record cash sale
        </Button>

        {lastOrder && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
            Order #{lastOrder.orderNumber} paid: {formatKes(lastOrder.totalKes)}
          </div>
        )}
      </div>
    </div>
  );
}