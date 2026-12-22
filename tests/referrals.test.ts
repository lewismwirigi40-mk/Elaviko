import { describe, it, expect } from "vitest";
import { REFERRAL_MILESTONES } from "@elaviko/shared";

describe("Referral milestone configuration", () => {
  it("has 3, 10, 25 milestones with 1, 3, 12 free months", () => {
    expect(REFERRAL_MILESTONES).toEqual([
      { referrals: 3, freeMonths: 1 },
      { referrals: 10, freeMonths: 3 },
      { referrals: 25, freeMonths: 12 },
    ]);
  });
});