import { describe, it, expect } from "vitest";
import { ORDER_STATES } from "@elaviko/shared";

describe("Order lifecycle states", () => {
  it("includes all specified states in order", () => {
    expect(ORDER_STATES).toEqual([
      "placed",
      "confirmed",
      "preparing",
      "ready",
      "out_for_delivery",
      "delivered",
      "paid",
      "closed",
      "cancelled",
    ]);
  });
});