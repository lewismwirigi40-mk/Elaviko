"use client";

import { formatKes, formatNumber } from "@/lib/format";
import { Card } from "@/components/ui/Card";

export interface ReportSummaryData {
  sales: {
    totals: {
      ordersCount: number;
      totalSalesKes: number;
      paidKes: number;
      unpaidKes: number;
      byMethod: { cash: number; stk: number; manual: number; card: number };
    };
    byDay: Array<{ date: string; salesKes: number; ordersCount: number }>;
  };
  items: {
    top: Array<{ productId: string; name: string; qtySold: number; revenueKes: number }>;
    slow: Array<{ productId: string; name: string; qtySold: number; revenueKes: number; stockQty: number }>;
  };
  counts: {
    members: number;
    openDebts: number;
    activeProducts: number;
  };
}

export function ReportCards({ summary }: { summary: ReportSummaryData }) {
  const { totals } = summary.sales;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs font-medium text-[var(--fg-muted)]">Total sales</p>
          <p className="mt-1 text-2xl font-bold text-[var(--fg)]">{formatKes(totals.totalSalesKes)}</p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">{formatNumber(totals.ordersCount)} orders</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[var(--fg-muted)]">Paid</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{formatKes(totals.paidKes)}</p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">Unpaid: {formatKes(totals.unpaidKes)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[var(--fg-muted)]">By method</p>
          <ul className="mt-2 space-y-1 text-xs text-[var(--fg-muted)]">
            <li>Cash: {formatKes(totals.byMethod.cash)}</li>
            <li>M-Pesa STK: {formatKes(totals.byMethod.stk)}</li>
            <li>Manual: {formatKes(totals.byMethod.manual)}</li>
            <li>Card: {formatKes(totals.byMethod.card)}</li>
          </ul>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[var(--fg-muted)]">Counts</p>
          <ul className="mt-2 space-y-1 text-xs text-[var(--fg-muted)]">
            <li>Members: {summary.counts.members}</li>
            <li>Open debts: {summary.counts.openDebts}</li>
            <li>Active products: {summary.counts.activeProducts}</li>
          </ul>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="text-sm font-semibold text-[var(--fg)]">Top items</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {summary.items.top.map((it) => (
              <li key={it.productId} className="flex justify-between">
                <span className="text-[var(--fg)]">{it.name}</span>
                <span className="text-[var(--fg-muted)]">
                  {it.qtySold} sold · {formatKes(it.revenueKes)}
                </span>
              </li>
            ))}
            {summary.items.top.length === 0 && (
              <li className="text-xs text-[var(--fg-muted)]">No sales in this period.</li>
            )}
          </ul>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-[var(--fg)]">Slow items</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {summary.items.slow.map((it) => (
              <li key={it.productId} className="flex justify-between">
                <span className="text-[var(--fg)]">{it.name}</span>
                <span className="text-[var(--fg-muted)]">
                  {it.qtySold} sold · stock {it.stockQty}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}