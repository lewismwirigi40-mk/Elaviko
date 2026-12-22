import { describe, it, expect } from "vitest";
import { AI_MATCH_THRESHOLD, seedFallbackNote } from "@elaviko/shared";

describe("AI assistant configuration", () => {
  it("has a default match threshold between 0 and 1", () => {
    expect(AI_MATCH_THRESHOLD).toBeGreaterThan(0);
    expect(AI_MATCH_THRESHOLD).toBeLessThanOrEqual(1);
  });

  it("does not guess below confidence threshold (documented policy)", () => {
    expect(seedFallbackNote).toContain("queued");
  });
});