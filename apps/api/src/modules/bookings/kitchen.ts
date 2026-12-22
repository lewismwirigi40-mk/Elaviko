import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export type KitchenStage = "queued" | "cooking" | "ready" | "served";

/**
 * Kitchen board groups active orders by derived stage from Order.state + item prep status.
 * We keep it deterministic without adding new schema fields.
 */
export async function getKitchenBoard(tx: TenantDb, storeId: string) {
  const orders = await tx.order.findMany({
    where: {
      storeId,
      state: { in: ["placed", "confirmed", "preparing", "ready"] },
    },
    orderBy: { createdAt: "asc" },
    include: { items: true },
  });

  const queued = orders.filter((o) => o.state === "placed" || o.state === "confirmed");
  const cooking = orders.filter((o) => o.state === "preparing");
  const ready = orders.filter((o) => o.state === "ready");
  const served = orders.filter((o) => o.state === "delivered");

  return { queued, cooking, ready, served };
}

export async function advanceKitchenOrder(
  tx: TenantDb,
  storeId: string,
  orderId: string,
  stage: KitchenStage,
) {
  const order = await tx.order.findFirst({ where: { id: orderId, storeId } });
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");

  const nextState =
    stage === "queued"
      ? "placed"
      : stage === "cooking"
        ? "preparing"
        : stage === "ready"
          ? "ready"
          : "delivered";

  return tx.order.update({
    where: { id: orderId, storeId },
    data: { state: nextState },
  });
}