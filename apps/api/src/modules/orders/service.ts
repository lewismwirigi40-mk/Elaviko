import type { TenantDb } from "@elaviko/db";
import type { CreateOrderInput, OrderState } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";
import { assertTransition, assertCancelReason } from "./lifecycle.js";

export async function nextOrderNumber(tx: TenantDb, storeId: string): Promise<number> {
  const last = await tx.order.findFirst({
    where: { storeId },
    orderBy: { orderNumber: "desc" },
    select: { orderNumber: true },
  });
  return (last?.orderNumber ?? 0) + 1;
}

export async function createOrder(
  tx: TenantDb,
  storeId: string,
  actorId: string | null,
  input: CreateOrderInput,
) {
  const productIds = input.items.map((i) => i.productId);
  const products = await tx.product.findMany({
    where: { storeId, id: { in: productIds } },
    include: { variants: true },
  });

  if (products.length !== new Set(productIds).size) {
    throw new AppError(400, "INVALID_PRODUCTS", "One or more products are unavailable");
  }

  let subtotal = 0;
  const itemRows: Array<{
    productId: string;
    variantId: string | null;
    nameSnapshot: string;
    variantSnapshot: string | null;
    unitPriceKes: number;
    unitCostKes: number | null;
    quantity: number;
    notes: string | null;
  }> = [];

  for (const line of input.items) {
    const p = products.find((x) => x.id === line.productId)!;
    if (p.soldOut || !p.isActive) {
      throw new AppError(400, "PRODUCT_SOLD_OUT", `${p.name} is sold out`);
    }

    let unitPrice = p.priceKes;
    let variantName: string | null = null;
    let unitCost = p.costKes ?? null;

    if (line.variantId) {
      const v = p.variants.find((x) => x.id === line.variantId);
      if (!v || !v.isActive) {
        throw new AppError(400, "INVALID_VARIANT", `Variant for ${p.name} is unavailable`);
      }
      if (v.stockQty < line.quantity) {
        throw new AppError(400, "INSUFFICIENT_STOCK", `Not enough stock for ${p.name} (${v.name})`);
      }
      unitPrice = v.priceKes;
      variantName = v.name;
      unitCost = v.costKes ?? unitCost;
    } else if (p.variants.length === 0) {
      if (p.stockQty < line.quantity) {
        throw new AppError(400, "INSUFFICIENT_STOCK", `Not enough stock for ${p.name}`);
      }
    }

    subtotal += unitPrice * line.quantity;
    itemRows.push({
      productId: p.id,
      variantId: line.variantId ?? null,
      nameSnapshot: p.name,
      variantSnapshot: variantName,
      unitPriceKes: unitPrice,
      unitCostKes: unitCost,
      quantity: line.quantity,
      notes: line.notes ?? null,
    });
  }

  let discountKes = 0;
  if (input.memberId) {
    const member = await tx.member.findFirst({ where: { id: input.memberId, storeId } });
    const membershipSetting = await tx.storeSetting.findUnique({
      where: { storeId_key: { storeId, key: "membership" } },
    });
    const enabled = Boolean((membershipSetting?.value as { enabled?: boolean } | null)?.enabled);
    const discountPercent =
      member?.discountPercentOverride ??
      Number((membershipSetting?.value as { discountPercent?: number } | null)?.discountPercent ?? 0);
    if (member && enabled && discountPercent > 0) {
      discountKes = Math.round((subtotal * discountPercent) / 100);
    }
  }

  let deliveryFeeKes = 0;
  if (input.fulfillmentMode === "delivery") {
    const deliverySetting = await tx.storeSetting.findUnique({
      where: { storeId_key: { storeId, key: "delivery" } },
    });
    deliveryFeeKes = Number((deliverySetting?.value as { feeKes?: number } | null)?.feeKes ?? 0);
  }

  const totalKes = Math.max(0, subtotal - discountKes + deliveryFeeKes);
  const orderNumber = await nextOrderNumber(tx, storeId);

  const order = await tx.order.create({
    data: {
      storeId,
      orderNumber,
      state: "placed",
      fulfillmentMode: input.fulfillmentMode,
      tableNumber: input.tableNumber ?? null,
      deliveryLocationText: input.deliveryLocationText,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      memberId: input.memberId ?? null,
      subtotalKes: subtotal,
      discountKes,
      deliveryFeeKes,
      totalKes,
      notes: input.notes,
      createdByVendorUserId: actorId,
      items: {
        create: itemRows.map((r) => ({ ...r, storeId })),
      },
    },
    include: { items: true },
  });

  // Deduct stock
  for (const line of input.items) {
    if (line.variantId) {
      await tx.productVariant.update({
        where: { id: line.variantId, storeId },
        data: { stockQty: { decrement: line.quantity } },
      });
    } else {
      const p = products.find((x) => x.id === line.productId)!;
      if (p.variants.length === 0) {
        await tx.product.update({
          where: { id: line.productId, storeId },
          data: { stockQty: { decrement: line.quantity } },
        });
      }
    }
  }

  return order;
}

export async function transitionOrderState(
  tx: TenantDb,
  storeId: string,
  orderId: string,
  to: OrderState,
  opts: { reason?: string; actorId?: string | null } = {},
) {
  const order = await tx.order.findFirst({ where: { id: orderId, storeId } });
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");

  assertTransition(order.state as OrderState, to);

  if (to === "cancelled") {
    const reason = assertCancelReason(opts.reason);
    return tx.order.update({
      where: { id: orderId, storeId },
      data: { state: to, cancelReason: reason, cancelledAt: new Date() },
    });
  }

  if (to === "paid") {
    return tx.order.update({
      where: { id: orderId, storeId },
      data: { state: to, paid: true },
    });
  }

  if (to === "closed") {
    return tx.order.update({
      where: { id: orderId, storeId },
      data: { state: to, closedAt: new Date() },
    });
  }

  return tx.order.update({
    where: { id: orderId, storeId },
    data: { state: to },
  });
}

export async function listOrders(
  tx: TenantDb,
  storeId: string,
  query: {
    state?: OrderState;
    includeClosed?: boolean;
    search?: string;
    page?: number;
    pageSize?: number;
  },
) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));

  const where = {
    storeId,
    ...(query.state
      ? { state: query.state }
      : query.includeClosed
        ? {}
        : { state: { notIn: ["closed", "cancelled"] as OrderState[] } }),
    ...(query.search
      ? {
          OR: [
            { customerName: { contains: query.search, mode: "insensitive" as const } },
            { customerPhone: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    tx.order.count({ where }),
    tx.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { items: true, payments: true },
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function getOrder(tx: TenantDb, storeId: string, orderId: string) {
  const order = await tx.order.findFirst({
    where: { id: orderId, storeId },
    include: { items: true, payments: true },
  });
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");
  return order;
}