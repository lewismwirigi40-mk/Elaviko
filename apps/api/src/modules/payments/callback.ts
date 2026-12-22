import { serviceDb } from "@elaviko/db";
import { darajaStkCallbackSchema } from "@elaviko/shared";
import { logger } from "../../logger.js";

export async function handleStkCallback(rawBody: unknown): Promise<{ ResultCode: number; ResultDesc: string }> {
  const parsed = darajaStkCallbackSchema.safeParse(rawBody);
  if (!parsed.success) {
    logger.warn({ rawBody }, "[mpesa callback] Invalid payload");
    return { ResultCode: 1, ResultDesc: "Invalid payload" };
  }

  const cb = parsed.data.Body.stkCallback;
  const receiptItem = cb.CallbackMetadata?.Item.find((i) => i.Name === "MpesaReceiptNumber");
  const receipt = receiptItem ? String(receiptItem.Value) : null;

  const payment = await serviceDb.payment.findUnique({
    where: { checkoutRequestId: cb.CheckoutRequestID },
  });

  if (!payment) {
    logger.warn({ checkoutId: cb.CheckoutRequestID }, "[mpesa callback] Unknown checkoutRequestId");
    return { ResultCode: 0, ResultDesc: "Accepted" };
  }

  // Idempotency: if already confirmed with same receipt, do nothing
  if (payment.status === "confirmed") {
    logger.info({ paymentId: payment.id }, "[mpesa callback] Already confirmed (idempotent)");
    return { ResultCode: 0, ResultDesc: "Accepted" };
  }

  if (cb.ResultCode !== 0) {
    await serviceDb.payment.update({
      where: { id: payment.id },
      data: {
        status: "failed",
        resultCode: cb.ResultCode,
        resultDesc: cb.ResultDesc,
        rawCallback: rawBody as object,
      },
    });
    return { ResultCode: 0, ResultDesc: "Accepted" };
  }

  await serviceDb.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "confirmed",
        resultCode: cb.ResultCode,
        resultDesc: cb.ResultDesc,
        mpesaReceiptNumber: receipt,
        confirmedAt: new Date(),
        rawCallback: rawBody as object,
      },
    });

    if (payment.orderId) {
      const order = await tx.order.findFirst({
        where: { id: payment.orderId },
        include: { payments: true },
      });
      if (order) {
        const confirmedTotal = order.payments
          .filter((p) => p.id === payment.id || (p.status === "confirmed" && p.id !== payment.id))
          .reduce((sum, p) => sum + p.amountKes, 0);

        if (confirmedTotal >= order.totalKes) {
          await tx.order.update({
            where: { id: order.id },
            data: { paid: true, state: "paid" },
          });
        }
      }
    }

    await tx.auditLog.create({
      data: {
        storeId: payment.storeId,
        actorType: "mpesa_callback",
        action: "payment.stk.confirmed",
        entityType: "Payment",
        entityId: payment.id,
        after: {
          amountKes: payment.amountKes,
          receipt,
          checkoutRequestId: payment.checkoutRequestId,
        },
      },
    });
  });

  return { ResultCode: 0, ResultDesc: "Accepted" };
}