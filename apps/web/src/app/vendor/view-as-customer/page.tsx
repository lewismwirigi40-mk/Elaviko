"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ViewAsCustomer } from "@/components/vendor/ViewAsCustomer";

export default function ViewAsCustomerPage() {
  const [meta, setMeta] = useState<{
    slug: string;
    name: string;
    productsCount: number;
    ordersCount: number;
    membersCount: number;
  } | null>(null);

  useEffect(() => {
    async function load() {
      const [storeRes, prodRes, ordRes, memRes] = await Promise.all([
        api.get<{ ok: boolean; store: { slug: string; name: string } }>("/api/stores/me"),
        api.get<{ ok: boolean; total: number }>("/api/products?pageSize=1"),
        api.get<{ ok: boolean; total: number }>("/api/orders?includeClosed=true&pageSize=1"),
        api.get<{ ok: boolean; total: number }>("/api/members?pageSize=1"),
      ]);
      setMeta({
        slug: storeRes.store.slug,
        name: storeRes.store.name,
        productsCount: prodRes.total,
        ordersCount: ordRes.total,
        membersCount: memRes.total,
      });
    }
    void load();
  }, []);

  if (!meta) {
    return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading preview...</p>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">View as customer</h1>
      <ViewAsCustomer
        storeSlug={meta.slug}
        storeName={meta.name}
        productsCount={meta.productsCount}
        ordersCount={meta.ordersCount}
        membersCount={meta.membersCount}
      />
    </div>
  );
}