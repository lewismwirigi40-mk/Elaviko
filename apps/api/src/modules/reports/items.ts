import type { TenantDb } from "@elaviko/db";

export async function topAndSlowItems(
  tx: TenantDb,
  storeId: string,
  opts: { from: Date; to: Date; limit?: number },
) {
  const limit = opts.limit ?? 10;
  const items = await tx.orderItem.findMany({
    where: {
      storeId,
      order: {
        createdAt: { gte: opts.from, lte: opts.to },
        state: { not: "cancelled" },
      },
    },
  });

  const map = new Map<
    string,
    { productId: string; name: string; qtySold: number; revenueKes: number }
  >();

  for (const item of items) {
    const cur =
      map.get(item.productId) ??
      { productId: item.productId, name: item.nameSnapshot, qtySold: 0, revenueKes: 0 };
    cur.qtySold += item.quantity;
    cur.revenueKes += item.unitPriceKes * item.quantity;
    map.set(item.productId, cur);
  }

  const all = Array.from(map.values());
  const sorted = [...all].sort((a, b) => b.qtySold - a.qtySold);

  const products = await tx.product.findMany({
    where: { storeId, isActive: true },
    select: { id: true, name: true, stockQty: true, soldOut: true },
  });

  const slow = products
    .map((p) => {
      const sold = map.get(p.id);
      return {
        productId: p.id,
        name: p.name,
        qtySold: sold?.qtySold ?? 0,
        revenueKes: sold?.revenueKes ?? 0,
        stockQty: p.stockQty,
        soldOut: p.soldOut,
      };
    })
    .sort((a, b) => a.qtySold - b.qtySold)
    .slice(0, limit);

  return {
    top: sorted.slice(0, limit),
    slow,
  };
}