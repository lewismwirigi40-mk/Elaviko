import { serviceDb } from "@elaviko/db";
import { config } from "../../config.js";
import { generateOpaqueToken, sha256Hex } from "../../lib/ids.js";
import { AppError } from "../../plugins/error.js";

export async function createPasswordResetToken(storeId: string, vendorUserId: string) {
  await serviceDb.passwordResetToken.updateMany({
    where: { vendorUserId, usedAt: null },
    data: { usedAt: new Date() },
  });

  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const expiresAt = new Date(
    Date.now() + config.RESET_TOKEN_TTL_MINUTES * 60 * 1000,
  );

  await serviceDb.passwordResetToken.create({
    data: {
      storeId,
      vendorUserId,
      tokenHash,
      expiresAt,
    },
  });

  return {
    rawToken,
    expiresAt,
    ttlMinutes: config.RESET_TOKEN_TTL_MINUTES,
  };
}

export async function consumePasswordResetToken(rawToken: string) {
  const tokenHash = sha256Hex(rawToken);
  const record = await serviceDb.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { vendorUser: true, store: true },
  });

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new AppError(
      400,
      "INVALID_RESET_TOKEN",
      "This reset link is invalid or has expired. Please request a new one.",
    );
  }

  return record;
}