"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { GraceCountdown } from "@/components/vendor/GraceCountdown";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatKes, formatNumber } from "@/lib/format";

interface SummaryResponse {
  ok: boolean;
  summary: {
    sales: {
      totals: {
        ordersCount: number;
        totalSalesKes: number;
        paidKes: number;
        unpaidKes: number;
      };
    };
    items: {
      top: Array<{ name: string; qtySold: number; revenueKes: number }>;
    };
    counts: {
      members: number;
      openDebts: number;
      activeProducts: number;
    };
  };
}

export default function VendorDashboardPage() {
  const [summary, setSummary] = useState<SummaryResponse["summary"] | null>(null);
  const [storeName, setStoreName] = useState("");
  const [slug, setSlug] = useState("");

  useEffect(() => {
    void api
      .get<{ ok: boolean; store: { name: string; slug: string } }>("/api/stores/me")
      .then((res) => {
        setStoreName(res.store.name);
        setSlug(res.store.slug);
      });
    void api
      .get<SummaryResponse>("/api/reports/summary")
      .then((res) => setSummary(res.summary));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">
          {storeName || "Dashboard"}
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">
          Real-time store overview. Share your storefront link to start receiving orders.
        </p>
      </div>

      <GraceCountdown />

      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <p className="text-xs font-medium text-[var(--fg-muted)]">30-day sales</p>
            <p className="mt-1 text-2xl font-extrabold text-[var(--fg)]">
              {formatKes(summary.sales.totals.totalSalesKes)}
            </p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              {formatNumber(summary.sales.totals.ordersCount)} orders
            </p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-[var(--fg-muted)]">Paid</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-600">
              {formatKes(summary.sales.totals.paidKes)}
            </p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Unpaid: {formatKes(summary.sales.totals.unpaidKes)}
            </p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-[var(--fg-muted)]">Members</p>
            <p className="mt-1 text-2xl font-extrabold text-[var(--fg)]">
              {summary.counts.members}
            </p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Open debts: {summary.counts.openDebts}
            </p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-[var(--fg-muted)]">Active products</p>
            <p className="mt-1 text-2xl font-extrabold text-[var(--fg)]">
              {summary.counts.activeProducts}
            </p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              <Link href="/vendor/products" className="text-[var(--primary)] hover:underline">
                Manage catalog →
              </Link>
            </p>
          </Card>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-bold text-[var(--fg)]">Quick actions</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/vendor/products/new"
              className="rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)]"
            >
              + Add product / service
            </Link>
            <Link
              href="/vendor/orders"
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--bg-subtle)]"
            >
              View orders
            </Link>
            <Link
              href="/vendor/settings/qr"
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--bg-subtle)]"
            >
              Store link &amp; QR
            </Link>
            {slug && (
              <Link
                href={`/s/${slug}`}
                target="_blank"
                className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--bg-subtle)]"
              >
                Open storefront ↗
              </Link>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-[var(--fg)]">Top sellers (30 days)</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {summary?.items.top.map((it, i) => (
              <li key={i} className="flex justify-between">
                <span className="text-[var(--fg)]">{it.name}</span>
                <span className="text-[var(--fg-muted)]">
                  {it.qtySold} sold · {formatKes(it.revenueKes)}
                </span>
              </li>
            ))}
            {(!summary || summary.items.top.length === 0) && (
              <li className="text-xs text-[var(--fg-muted)]">No sales in the last 30 days yet.</li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}