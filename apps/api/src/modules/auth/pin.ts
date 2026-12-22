import { serviceDb } from "@elaviko/db";
import { config } from "../../config.js";
import { hashPin, verifyPin } from "../../lib/argon.js";
import { AppError } from "../../plugins/error.js";

export async function setupVendorPin(
  vendorUserId: string,
  pin: string,
  deviceId: string,
): Promise<void> {
  const hash = await hashPin(pin);
  await serviceDb.vendorUser.update({
    where: { id: vendorUserId },
    data: {
      pinHash: hash,
      pinDeviceId: deviceId,
      pinFailedCount: 0,
    },
  });
}

export async function unlockVendorPin(
  vendorUserId: string,
  pin: string,
  deviceId: string,
): Promise<void> {
  const user = await serviceDb.vendorUser.findUnique({
    where: { id: vendorUserId },
  });

  if (!user || !user.pinHash || user.pinDeviceId !== deviceId) {
    throw new AppError(400, "PIN_NOT_SETUP", "PIN unlock is not set up on this device");
  }

  if (user.pinFailedCount >= config.PIN_MAX_ATTEMPTS) {
    throw new AppError(
      429,
      "PIN_LOCKED",
      "Too many wrong PIN attempts. Please log in with your password.",
    );
  }

  const ok = await verifyPin(user.pinHash, pin);
  if (!ok) {
    const failed = user.pinFailedCount + 1;
    await serviceDb.vendorUser.update({
      where: { id: user.id },
      data: { pinFailedCount: failed },
    });
    throw new AppError(
      401,
      "INVALID_PIN",
      `Wrong PIN. ${Math.max(0, config.PIN_MAX_ATTEMPTS - failed)} attempt(s) left.`,
    );
  }

  await serviceDb.vendorUser.update({
    where: { id: user.id },
    data: { pinFailedCount: 0 },
  });
}