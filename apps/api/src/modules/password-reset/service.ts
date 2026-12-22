import { serviceDb } from "@elaviko/db";
import { passwordResetTemplate, sendMail, isLiveMailMode } from "@elaviko/mail";
import { config } from "../../config.js";
import { hashPassword } from "../../lib/argon.js";
import { AppError } from "../../plugins/error.js";
import { createPasswordResetToken, consumePasswordResetToken } from "./tokens.js";
import { logger } from "../../logger.js";

export async function requestPasswordReset(emailRaw: string): Promise<void> {
  const email = emailRaw.trim().toLowerCase();
  const user = await serviceDb.vendorUser.findUnique({
    where: { email },
    include: { store: true },
  });

  if (!user || !user.isActive) {
    logger.info({ email }, "[reset] Requested for non-existent account (ignored)");
    return;
  }

  const { rawToken, ttlMinutes } = await createPasswordResetToken(
    user.storeId,
    user.id,
  );

  const resetUrl = `${config.WEB_URL}/reset/${rawToken}`;
  const tpl = passwordResetTemplate({
    name: user.name,
    storeName: user.store.name,
    resetUrl,
    ttlMinutes,
    isTestMode: !isLiveMailMode(),
  });

  try {
    const res = await sendMail({
      to: user.email,
      subject: tpl.subject,
      html: tpl.html,
      text: tpl.text,
    });
    logger.info(
      { email: user.email, mode: res.mode, skipped: res.skipped ?? false },
      "[reset] Password reset email processed",
    );
  } catch (err) {
    logger.error({ err }, "[reset] Failed to send reset email");
    if (config.isProd) {
      throw new AppError(
        502,
        "MAIL_SEND_FAILED",
        "Could not send reset email right now. Please try again.",
      );
    }
    // In dev, don't block the UI if SMTP is not configured yet
  }
}

export async function completePasswordReset(
  rawToken: string,
  newPassword: string,
): Promise<void> {
  const record = await consumePasswordResetToken(rawToken);
  const passwordHash = await hashPassword(newPassword);

  await serviceDb.$transaction([
    serviceDb.vendorUser.update({
      where: { id: record.vendorUserId },
      data: { passwordHash, pinHash: null, pinDeviceId: null, pinFailedCount: 0 },
    }),
    serviceDb.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    serviceDb.session.updateMany({
      where: { vendorUserId: record.vendorUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
}