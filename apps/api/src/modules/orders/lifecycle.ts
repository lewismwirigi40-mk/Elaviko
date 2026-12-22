import type { OrderState } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

const TRANSITIONS: Record<OrderState, OrderState[]> = {
  placed: ["confirmed", "cancelled"],
  confirmed: ["preparing", "ready", "out_for_delivery", "cancelled"],
  preparing: ["ready", "out_for_delivery", "cancelled"],
  ready: ["out_for_delivery", "delivered", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: ["paid", "closed"],
  paid: ["closed"],
  closed: [],
  cancelled: [],
};

export function canTransition(from: OrderState, to: OrderState): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: OrderState, to: OrderState): void {
  if (!canTransition(from, to)) {
    throw new AppError(
      400,
      "INVALID_ORDER_TRANSITION",
      `Cannot move order from ${from} to ${to}`,
    );
  }
}

export function assertCancelReason(reason: string | undefined): string {
  if (!reason || reason.trim().length < 2) {
    throw new AppError(
      400,
      "CANCEL_REASON_REQUIRED",
      "A reason is required to cancel an order",
    );
  }
  return reason.trim();
}