import { serviceDb } from "@elaviko/db";
import { initiateStkPush, platformDarajaConfig } from "../../lib/daraja.js";
import { AppError } from "../../plugins/error.js";
import { normalizeKenyanPhone } from "../../lib/phone.js";
import type { TierSlug } from "@elaviko/shared";

export async function initiatePlatformSubscriptionStk(params: {
  storeId: string;
  phone: string;
  tierSlug: TierSlug;
  billingCycle: "monthly" | "annual" | "lifetime";
  amountKes: number;
}) {
  const cfg = platformDarajaConfig();
  if (!cfg.consumerKey || !cfg.shortcode) {
    throw new AppError(
      503,
      "MPESA_PLATFORM_NOT_CONFIGURED",
      "Platform M-Pesa credentials are not configured yet. Choose Free or wait for admin to add credentials.",
    );
  }

  const phone = normalizeKenyanPhone(params.phone);
  const accountReference = `ELV-${params.tierSlug.toUpperCase()}-${params.storeId.slice(0, 6)}`;

  const payment = await serviceDb.payment.create({
    data: {
      storeId: params.storeId,
      purpose: "subscription",
      method: "stk",
      status: "pending",
      amountKes: params.amountKes,
      phone,
      accountReference,
    },
  });

  try {
    const res = await initiateStkPush({
      phone,
      amountKes: params.amountKes,
      accountReference,
      description: `Elaviko ${params.tierSlug} ${params.billingCycle}`,
      callbackUrl: cfg.callbackUrl,
      consumerKey: cfg.consumerKey,
      consumerSecret: cfg.consumerSecret,
      shortcode: cfg.shortcode,
      passkey: cfg.passkey,
      environment: cfg.environment,
    });

    await serviceDb.payment.update({
      where: { id: payment.id },
      data: {
        merchantRequestId: res.merchantRequestId,
        checkoutRequestId: res.checkoutRequestId,
      },
    });

    return {
      paymentId: payment.id,
      checkoutRequestId: res.checkoutRequestId,
      merchantRequestId: res.merchantRequestId,
      customerMessage: res.customerMessage,
    };
  } catch (err) {
    await serviceDb.payment.update({
      where: { id: payment.id },
      data: {
        status: "failed",
        resultDesc: err instanceof Error ? err.message : "STK push failed",
      },
    });
    throw new AppError(
      502,
      "STK_PUSH_FAILED",
      "Could not initiate platform M-Pesa prompt. Please try again.",
    );
  }
}
