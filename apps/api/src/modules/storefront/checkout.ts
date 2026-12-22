import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { createOrder } from "../orders/service.js";
import { initiateOrderStk } from "../payments/stk.js";
import { normalizeKenyanPhone } from "../../lib/phone.js";

export async function guestCheckout(
  storeSlug: string,
  input: {
    items: Array<{ productId: string; variantId?: string | null; quantity: number }>;
    customerName: string;
    customerPhone: string;
    fulfillmentMode: "dine_in" | "pickup" | "delivery";
    deliveryLocationText?: string;
    tableNumber?: number | null;
    paymentMethod: "stk" | "manual";
    notes?: string;
    referralOrMemberPhone?: string;
  },
) {
  const store = await serviceDb.store.findUnique({
    where: { slug: storeSlug },
    select: { id: true, storefrontPausedAt: true, tierSlug: true },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Storefront not found");
  if (store.storefrontPausedAt) {
    throw new AppError(
      409,
      "STOREFRONT_PAUSED",
      "New orders are paused on this storefront. Please contact the business directly.",
    );
  }

  const phone = normalizeKenyanPhone(input.customerPhone);

  // Resolve member by phone if exists
  const member = await serviceDb.member.findUnique({
    where: { storeId_phone: { storeId: store.id, phone } },
    select: { id: true },
  });

  const order = await serviceDb.$transaction(async (tx) =>
    createOrder(tx, store.id, null, {
      items: input.items,
      fulfillmentMode: input.fulfillmentMode,
      tableNumber: input.tableNumber ?? null,
      deliveryLocationText: input.deliveryLocationText,
      customerName: input.customerName,
      customerPhone: phone,
      memberId: member?.id ?? null,
      paymentMethod: input.paymentMethod,
      notes: input.notes,
    }),
  );

  if (input.paymentMethod === "stk") {
    const stk = await serviceDb.$transaction(async (tx) =>
      initiateOrderStk(tx, store.id, {
        orderId: order.id,
        phone,
        amountKes: order.totalKes,
        accountReference: `ORD-${order.orderNumber}`,
        description: `Order #${order.orderNumber}`,
        purpose: "order",
      }),
    );
    return { order, payment: stk };
  }

  return {
    order,
    payment: null,
    manualPaymentInstructions: "Pay at pickup or follow the business instructions.",
  };
}

export async function trackOrder(
  storeSlug: string,
  orderId: string,
  phone?: string,
) {
  const store = await serviceDb.store.findUnique({
    where: { slug: storeSlug },
    select: { id: true, name: true },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Storefront not found");

  const order = await serviceDb.order.findFirst({
    where: { id: orderId, storeId: store.id },
    include: { items: true, payments: true },
  });
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");

  if (phone && order.customerPhone && order.customerPhone !== normalizeKenyanPhone(phone)) {
    // Still return status without sensitive info if mismatched
    return {
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        state: order.state,
        paid: order.paid,
        totalKes: order.totalKes,
      },
    };
  }

  return { order };
}

export type { TenantDb };
