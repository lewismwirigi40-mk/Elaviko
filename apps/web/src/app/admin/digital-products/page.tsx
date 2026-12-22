"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatKes } from "@/lib/format";

interface DigitalProductRow {
  id: string;
  slug: string;
  title: string;
  priceKes: number;
  isActive: boolean;
  fileName: string;
}

interface DigitalOrderRow {
  id: string;
  productId: string;
  customerEmail: string;
  status: string;
  createdAt: string;
}

export default function AdminDigitalProductsPage() {
  const [products, setProducts] = useState<DigitalProductRow[]>([]);
  const [orders, setOrders] = useState<DigitalOrderRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; products: DigitalProductRow[]; orders: DigitalOrderRow[] }>(
        "/api/admin/digital-products",
      )
      .then((res) => {
        setProducts(res.products);
        setOrders(res.orders);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const confirmPaid = async (orderId: string) => {
    await api.post(`/api/admin/digital-orders/${orderId}/confirm-paid`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Digital products</h1>

      <Card>
        <h2 className="text-base font-bold text-[var(--fg)]">Products</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {products.map((p) => (
            <li key={p.id} className="flex justify-between">
              <span>{p.title} ({p.slug})</span>
              <span className="font-semibold text-[var(--primary)]">{formatKes(p.priceKes)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="text-base font-bold text-[var(--fg)]">Orders</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {orders.map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-2">
              <span>
                {o.customerEmail} · <span className="text-xs uppercase">{o.status}</span>
              </span>
              {o.status === "pending_payment" && (
                <Button size="sm" onClick={() => void confirmPaid(o.id)}>
                  Confirm paid &amp; release link
                </Button>
              )}
            </li>
          ))}
          {orders.length === 0 && (
            <li className="text-xs text-[var(--fg-muted)]">No digital orders yet.</li>
          )}
        </ul>
      </Card>
    </div>
  );
}