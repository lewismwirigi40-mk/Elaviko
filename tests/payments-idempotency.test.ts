import { describe, it, expect, afterAll } from "vitest";
import { serviceDb } from "@elaviko/db";

describe("M-Pesa callback idempotency", () => {
  const receipt = `TESTRECEIPT${Date.now()}`;
  let storeId: string;
  let paymentId: string;

  afterAll(async () => {
    if (paymentId) {
      await serviceDb.payment.delete({ where: { id: paymentId } }).catch(() => {});
    }
    if (storeId) {
      await serviceDb.store.delete({ where: { id: storeId } }).catch(() => {});
    }
    await serviceDb.$disconnect();
  });

  it("prevents duplicate receipt numbers via unique constraint", async () => {
    const suffix = Date.now().toString(36);
    const store = await serviceDb.store.create({
      data: {
        slug: `idem-${suffix}`,
        name: "Idempotency Test",
        businessType: "retail",
        graceEndsAt: new Date(Date.now() + 30 * 86400000),
      },
    });
    storeId = store.id;

    const p = await serviceDb.payment.create({
      data: {
        storeId,
        purpose: "order",
        method: "stk",
        status: "confirmed",
        amountKes: 500,
        mpesaReceiptNumber: receipt,
      },
    });
    paymentId = p.id;

    await expect(
      serviceDb.payment.create({
        data: {
          storeId,
          purpose: "order",
          method: "stk",
          status: "confirmed",
          amountKes: 500,
          mpesaReceiptNumber: receipt,
        },
      }),
    ).rejects.toThrow();
  });
});