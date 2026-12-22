import { describe, it, expect } from "vitest";
import { sha256Hex } from "@elaviko/shared";

describe("Password reset token hashing", () => {
  it("hashes deterministically and hides raw token", () => {
    const raw = "sample-reset-token-1234567890";
    const hash1 = sha256Hex(raw);
    const hash2 = sha256Hex(raw);
    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(raw);
    expect(hash1.length).toBe(64);
  });
});