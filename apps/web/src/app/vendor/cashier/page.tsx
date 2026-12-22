"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { CashierScreen, type CashierProduct } from "@/components/vendor/CashierScreen";

export default function VendorCashierPage() {
  const [products, setProducts] = useState<CashierProduct[]>([]);

  useEffect(() => {
    void api
      .get<{ ok: boolean; items: CashierProduct[] }>("/api/products?pageSize=100")
      .then((res) => setProducts(res.items));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Cashier</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Fast point-of-sale screen. Tap products, record cash sales, and update stock automatically.
        </p>
      </div>
      <CashierScreen products={products} />
    </div>
  );
}