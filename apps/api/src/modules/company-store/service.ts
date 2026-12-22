import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { normalizeKenyanPhone } from "../../lib/phone.js";
import { initiateOrderStk } from "../payments/stk.js";
import { issueSignedDownloadForOrder } from "./signed-links.js";

export async function listCompanyDigitalProducts() {
  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true, slug: true, name: true },
  });

  const products = await serviceDb.digitalProduct.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return { company, products };
}

export async function checkoutCompanyDigitalProduct(input: {
  productId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  paymentMethod: "stk" | "manual";
}) {
  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });
  if (!company) throw new AppError(404, "COMPANY_STORE_NOT_FOUND", "Company store not found");

  const product = await serviceDb.digitalProduct.findUnique({
    where: { id: input.productId },
  });
  if (!product || !product.isActive) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Digital product not found");
  }

  const phone = normalizeKenyanPhone(input.customerPhone);

  const order = await serviceDb.digitalProductOrder.create({
    data: {
      productId: product.id,
      customerName: input.customerName.trim(),
      customerPhone: phone,
      customerEmail: input.customerEmail.trim().toLowerCase(),
      status: "pending_payment",
      paymentMethod: input.paymentMethod,
    },
  });

  if (input.paymentMethod === "stk") {
    const stk = await serviceDb.$transaction(async (tx) =>
      initiateOrderStk(tx, company.id, {
        phone,
        amountKes: product.priceKes,
        accountReference: `DIG-${order.id.slice(0, 8)}`,
        description: `Digital: ${product.title.slice(0, 40)}`,
        purpose: "company_store",
      }),
    );

    await serviceDb.digitalProductOrder.update({
      where: { id: order.id },
      data: { paymentId: stk.paymentId },
    });

    return { order, stk };
  }

  return {
    order,
    stk: null,
    message:
      "Send payment to the company M-Pesa details shown at checkout. Once confirmed by admin, your signed download link will be issued by email.",
  };
}

export async function markDigitalOrderPaid(orderId: string, paymentId?: string) {
  await serviceDb.digitalProductOrder.update({
    where: { id: orderId },
    data: {
      status: "paid",
      paymentId: paymentId ?? undefined,
    },
  });
  return issueSignedDownloadForOrder(orderId);
}
