import { describe, it, expect } from "vitest";
import { guardRecipient } from "@elaviko/mail";

describe("EMAIL_MODE guard", () => {
  it("rewrites non-allowlisted recipients in test mode", () => {
    process.env.EMAIL_MODE = "test";
    process.env.EMAIL_TEST_FALLBACK = "meridiansmartos@gmail.com";
    process.env.EMAIL_TEST_ALLOWLIST = "meridiansmartos@gmail.com";

    const result = guardRecipient(["stranger@example.com"]);
    expect(result[0]?.rewritten).toBe(true);
    expect(result[0]?.effective).toBe("meridiansmartos@gmail.com");
  });

  it("does not rewrite allowlisted recipients in test mode", () => {
    process.env.EMAIL_MODE = "test";
    process.env.EMAIL_TEST_ALLOWLIST = "meridiansmartos@gmail.com";

    const result = guardRecipient(["meridiansmartos@gmail.com"]);
    expect(result[0]?.rewritten).toBe(false);
  });
});