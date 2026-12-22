"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { OrderDetail, type OrderDetailData } from "@/components/vendor/OrderDetail";

export default function VendorOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetailData | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; order: OrderDetailData }>(`/api/orders/${params.id}`)
      .then((res) => setOrder(res.order));
  };

  useEffect(() => {
    load();
  }, [params.id]);

  if (!order) {
    return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading order...</p>;
  }

  return (
    <OrderDetail
      order={order}
      onClose={() => router.push("/vendor/orders")}
      onRefresh={load}
    />
  );
}