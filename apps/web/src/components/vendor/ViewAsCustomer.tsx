"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function ViewAsCustomer({
  storeSlug,
  storeName,
  productsCount,
  ordersCount,
  membersCount,
  currency = "KES",
}: {
  storeSlug: string;
  storeName: string;
  productsCount: number;
  ordersCount: number;
  membersCount: number;
  currency?: string;
}) {
  const [refreshing, setRefreshing] = useState(false);
  const storeUrl = `${process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3688"}/s/${storeSlug}`;

  const refresh = () => {
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            Storefront preview
          </p>
          <h2 className="mt-1 text-xl font-bold text-[var(--fg)]">{storeName}</h2>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">{storeUrl}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary">{productsCount} products</Badge>
          <Badge variant="gold">{ordersCount} orders</Badge>
          <Badge variant="neutral">{membersCount} members</Badge>
          <Button size="sm" variant="secondary" onClick={refresh} loading={refreshing}>
            Refresh
          </Button>
          <a
            href={storeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center rounded-xl bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-fg)]"
          >
            Open storefront ↗
          </a>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
        <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          <span className="ml-3 truncate rounded-lg bg-[var(--bg-elevated)] px-3 py-1 text-xs text-[var(--fg-muted)]">
            {storeUrl}
          </span>
        </div>
        <iframe
          key={refreshing ? "r" : "n"}
          src={storeUrl}
          title={`Storefront preview — ${storeName}`}
          className="h-[70vh] w-full bg-[var(--bg)]"
        />
      </div>
      <p className="text-xs text-[var(--fg-muted)]">
        This is exactly what customers see. Share the link or print its QR from{" "}
        <span className="font-semibold text-[var(--fg)]">Settings → QR</span>.
      </p>
    </div>
  );
}