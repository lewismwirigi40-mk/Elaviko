import { describe, it, expect } from "vitest";
import { daysRemaining, GRACE_PERIOD_DAYS, addDays } from "@elaviko/shared";

describe("Billing grace logic", () => {
  it("counts down days remaining correctly", () => {
    const now = new Date();
    const target = addDays(now, GRACE_PERIOD_DAYS);
    expect(daysRemaining(target, now)).toBeGreaterThanOrEqual(29);
    expect(daysRemaining(target, now)).toBeLessThanOrEqual(31);
  });

  it("returns 0 when expired", () => {
    const now = new Date();
    const past = addDays(now, -2);
    expect(daysRemaining(past, now)).toBe(0);
  });
});