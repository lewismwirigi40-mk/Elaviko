import { randomBytes, createHash } from "node:crypto";

export function generateOpaqueToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function generateReferralCode(prefix = "ELV"): string {
  return `${prefix}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export function generateNumericCode(digits = 6): string {
  const max = 10 ** digits;
  const buf = randomBytes(4).readUInt32BE(0);
  return String(buf % max).padStart(digits, "0");
}