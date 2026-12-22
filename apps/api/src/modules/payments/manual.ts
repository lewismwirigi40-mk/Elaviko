import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export async function recordManualPayment(
  tx: TenantDb,
  storeId: string,
  actorId: string,
  input: {
    orderId?: string;
    amountKes: number;
    method: "manual" | "cash" | "card";
    reference: string;
    phone?: string;
    note?: string;
  },
) {
  if (input.orderId) {
    const order = await tx.order.findFirst({
      where: { id: input.orderId, storeId },
    });
    if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");
    if (order.state === "cancelled") {
      throw new AppError(400, "ORDER_CANCELLED", "Cannot pay a cancelled order");
    }
  }

  const payment = await tx.payment.create({
    data: {
      storeId,
      orderId: input.orderId ?? null,
      purpose: "order",
      method: input.method,
      status: "confirmed",
      amountKes: input.amountKes,
      phone: input.phone ?? null,
      accountReference: input.reference,
      confirmedByVendorId: actorId,
      confirmedAt: new Date(),
    },
  });

  if (input.orderId) {
    const order = await tx.order.findFirst({
      where: { id: input.orderId, storeId },
      include: { payments: true },
    });
    const totalPaid = order!.payments
      .filter((p) => p.status === "confirmed")
      .reduce((sum, p) => sum + p.amountKes, 0);

    if (totalPaid >= order!.totalKes) {
      await tx.order.update({
        where: { id: order!.id, storeId },
        data: { paid: true, state: "paid" },
      });
    }
  }

  return payment;
}