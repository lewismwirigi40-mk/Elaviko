import type { TenantDb } from "@elaviko/db";
import { nairobiDateKey, startOfNairobiDay, endOfNairobiDay } from "@elaviko/shared";

export async function getDailyLedger(tx: TenantDb, storeId: string, date: Date = new Date()) {
  const from = startOfNairobiDay(date);
  const to = endOfNairobiDay(date);

  const [orders, payments] = await Promise.all([
    tx.order.findMany({
      where: {
        storeId,
        createdAt: { gte: from, lte: to },
        state: { in: ["delivered", "paid", "closed", "cancelled"] },
      },
      orderBy: { createdAt: "desc" },
      include: { items: true, payments: true },
    }),
    tx.payment.findMany({
      where: { storeId, createdAt: { gte: from, lte: to } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const grossKes = orders
    .filter((o) => o.state !== "cancelled")
    .reduce((sum, o) => sum + o.totalKes, 0);

  const confirmedPayments = payments.filter((p) => p.status === "confirmed");
  const confirmedTotalKes = confirmedPayments.reduce((sum, p) => sum + p.amountKes, 0);

  const cashKes = confirmedPayments
    .filter((p) => p.method === "cash")
    .reduce((sum, p) => sum + p.amountKes, 0);

  const stkKes = confirmedPayments
    .filter((p) => p.method === "stk")
    .reduce((sum, p) => sum + p.amountKes, 0);

  const manualKes = confirmedPayments
    .filter((p) => p.method === "manual")
    .reduce((sum, p) => sum + p.amountKes, 0);

  const cardKes = confirmedPayments
    .filter((p) => p.method === "card")
    .reduce((sum, p) => sum + p.amountKes, 0);

  return {
    dateKey: nairobiDateKey(date),
    from: from.toISOString(),
    to: to.toISOString(),
    orders,
    payments,
    totals: {
      ordersCount: orders.length,
      cancelledCount: orders.filter((o) => o.state === "cancelled").length,
      grossKes,
      confirmedPaymentsKes: confirmedTotalKes,
      cashKes,
      stkKes,
      manualKes,
      cardKes,
    },
  };
}