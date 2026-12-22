import type { TenantDb } from "@elaviko/db";

export async function salesByPeriod(
  tx: TenantDb,
  storeId: string,
  opts: { from: Date; to: Date },
) {
  const orders = await tx.order.findMany({
    where: {
      storeId,
      createdAt: { gte: opts.from, lte: opts.to },
      state: { not: "cancelled" },
    },
    include: { payments: true },
  });

  const payments = orders.flatMap((o) => o.payments).filter((p) => p.status === "confirmed");

  const totalSalesKes = orders.reduce((sum, o) => sum + o.totalKes, 0);
  const paidKes = payments.reduce((sum, p) => sum + p.amountKes, 0);

  const byMethod = {
    cash: payments.filter((p) => p.method === "cash").reduce((s, p) => s + p.amountKes, 0),
    stk: payments.filter((p) => p.method === "stk").reduce((s, p) => s + p.amountKes, 0),
    manual: payments.filter((p) => p.method === "manual").reduce((s, p) => s + p.amountKes, 0),
    card: payments.filter((p) => p.method === "card").reduce((s, p) => s + p.amountKes, 0),
  };

  const byDayMap = new Map<string, { salesKes: number; ordersCount: number }>();
  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const cur = byDayMap.get(key) ?? { salesKes: 0, ordersCount: 0 };
    cur.salesKes += o.totalKes;
    cur.ordersCount += 1;
    byDayMap.set(key, cur);
  }

  return {
    from: opts.from.toISOString(),
    to: opts.to.toISOString(),
    totals: {
      ordersCount: orders.length,
      totalSalesKes,
      paidKes,
      unpaidKes: Math.max(0, totalSalesKes - paidKes),
      byMethod,
    },
    byDay: Array.from(byDayMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date, ...v })),
  };
}