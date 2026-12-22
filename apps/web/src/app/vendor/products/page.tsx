"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatKes } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  kind: string;
  priceKes: number;
  stockQty: number;
  soldOut: boolean;
  isActive: boolean;
  images: Array<{ url: string }>;
  category?: { name: string } | null;
}

export default function VendorProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [search, setSearch] = useState("");

  const load = () => {
    const qs = new URLSearchParams({ includeInactive: "true", pageSize: "100" });
    if (search.trim()) qs.set("search", search.trim());
    void api
      .get<{ ok: boolean; items: ProductRow[] }>(`/api/products?${qs.toString()}`)
      .then((res) => setProducts(res.items));
  };

  useEffect(() => {
    load();
  }, [search]);

  const remove = async (id: string) => {
    if (!window.confirm("Delete this product permanently?")) return;
    await api.delete(`/api/products/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--fg)]">Products &amp; Services</h1>
          <p className="text-sm text-[var(--fg-muted)]">
            Manage your catalog, images, variants, stock, and pricing.
          </p>
        </div>
        <Link
          href="/vendor/products/new"
          className="inline-flex h-10 items-center rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-[var(--primary-fg)]"
        >
          + New product / service
        </Link>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search catalog..."
        className="h-10 w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
      />

      <div className="space-y-3">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-subtle)]">
                {p.images[0]?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--fg)]">{p.name}</span>
                  <Badge variant="neutral">{p.kind}</Badge>
                  {p.soldOut && <Badge variant="danger">Sold out</Badge>}
                  {!p.isActive && <Badge variant="warning">Hidden</Badge>}
                </div>
                <p className="mt-1 text-xs text-[var(--fg-muted)]">
                  {p.category?.name ?? "Uncategorized"} · Stock {p.stockQty} · {formatKes(p.priceKes)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/vendor/products/${p.id}`}
                className="inline-flex h-9 items-center rounded-xl border border-[var(--border)] px-3 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--bg-subtle)]"
              >
                Edit
              </Link>
              <Button size="sm" variant="danger" onClick={() => void remove(p.id)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
            No products yet. Add your first item to start selling.
          </p>
        )}
      </div>
    </div>
  );
}