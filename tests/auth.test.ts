import { describe, it, expect, afterAll } from "vitest";
import { serviceDb } from "@elaviko/db";
import { hashPassword, verifyPassword, hashPin, verifyPin } from "@elaviko/shared";

describe("Password and PIN hashing (Argon2id)", () => {
  afterAll(async () => {
    await serviceDb.$disconnect();
  });

  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("StrongPassword123!");
    expect(hash).not.toBe("StrongPassword123!");
    expect(await verifyPassword(hash, "StrongPassword123!")).toBe(true);
    expect(await verifyPassword(hash, "WrongPassword")).toBe(false);
  });

  it("hashes and verifies PINs", async () => {
    const hash = await hashPin("1234");
    expect(await verifyPin(hash, "1234")).toBe(true);
    expect(await verifyPin(hash, "9999")).toBe(false);
  });
});