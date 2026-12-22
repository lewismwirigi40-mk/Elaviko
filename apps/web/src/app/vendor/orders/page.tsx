"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { OrderBoard, type OrderRow } from "@/components/vendor/OrderBoard";
import { OrderDetail, type OrderDetailData } from "@/components/vendor/OrderDetail";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<OrderDetailData | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; items: OrderRow[] }>("/api/orders?pageSize=100")
      .then((res) => setOrders(res.items));
  };

  useEffect(() => {
    load();
  }, []);

  const openOrder = async (order: OrderRow) => {
    setSelectedId(order.id);
    const res = await api.get<{ ok: boolean; order: OrderDetailData }>(`/api/orders/${order.id}`);
    setDetail(res.order);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Orders</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Move orders through placed → confirmed → preparing → ready → delivered → paid.
        </p>
      </div>

      <OrderBoard orders={orders} onSelect={(o) => void openOrder(o)} onRefresh={load} />

      {selectedId && detail && (
        <OrderDetail
          order={detail}
          onClose={() => {
            setSelectedId(null);
            setDetail(null);
          }}
          onRefresh={load}
        />
      )}
    </div>
  );
}