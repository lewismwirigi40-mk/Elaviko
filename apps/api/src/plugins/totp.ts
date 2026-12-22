import fp from "fastify-plugin";
import { authenticator } from "otplib";
import type { FastifyInstance } from "fastify";
import { AppError } from "./error.js";

authenticator.options = { window: 1 };

export function generateTotpSecret(): string {
  return authenticator.generateSecret();
}

export function buildTotpUri(email: string, secret: string): string {
  return authenticator.keyuri(email, "Elaviko Admin", secret);
}

export function verifyTotpCode(secret: string, token: string): boolean {
  if (!secret || !token) return false;
  try {
    return authenticator.verify({ token, secret });
  } catch {
    return false;
  }
}

export default fp(async function totpPlugin(_app: FastifyInstance) {
  // exports above
});

export function requireTotp(secret: string | null, code: string): void {
  if (!secret) {
    throw new AppError(400, "TOTP_NOT_SET", "TOTP is not configured for this account");
  }
  if (!verifyTotpCode(secret, code)) {
    throw new AppError(401, "INVALID_TOTP", "Invalid authenticator code");
  }
}