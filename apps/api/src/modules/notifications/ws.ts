import { pushToStore } from "../../plugins/ws.js";

export function pushNotificationEvent(storeId: string, payload: {
  id: string;
  type: string;
  title: string;
  body: string;
  data?: unknown;
  createdAt: Date;
}): void {
  pushToStore(storeId, {
    type: "notification",
    payload: {
      ...payload,
      createdAt: payload.createdAt.toISOString(),
    },
    at: new Date().toISOString(),
  });
}

export function pushOrderUpdated(storeId: string, order: {
  id: string;
  orderNumber: number;
  state: string;
  paid: boolean;
  totalKes: number;
}): void {
  pushToStore(storeId, {
    type: "order_updated",
    payload: order,
    at: new Date().toISOString(),
  });
}

export function pushBookingUpdated(storeId: string, booking: {
  id: string;
  status: string;
  startsAt: Date;
}): void {
  pushToStore(storeId, {
    type: "booking_updated",
    payload: { ...booking, startsAt: booking.startsAt.toISOString() },
    at: new Date().toISOString(),
  });
}