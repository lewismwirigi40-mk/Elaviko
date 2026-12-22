import type { TenantDb } from "@elaviko/db";
import { initiateStkPush, platformDarajaConfig } from "../../lib/daraja.js";
import { AppError } from "../../plugins/error.js";

export async function initiateOrderStk(
  tx: TenantDb,
  storeId: string,
  input: {
    orderId?: string;
    phone: string;
    amountKes: number;
    accountReference: string;
    description: string;
    purpose: "order" | "debt" | "deposit" | "subscription" | "company_store";
  },
) {
  const store = await tx.store.findUnique({ where: { id: storeId } });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Store not found");

  // Vendor Daraja config takes precedence; platform only for subscription
  let cfg: {
    consumerKey: string;
    consumerSecret: string;
    shortcode: string;
    passkey: string;
    callbackUrl: string;
    environment: "sandbox" | "production";
  };

  if (input.purpose === "subscription") {
    cfg = platformDarajaConfig();
  } else {
    const row = await tx.storeSetting.findUnique({
      where: { storeId_key: { storeId, key: "daraja" } },
    });
    const value = row?.value as {
      enabled?: boolean;
      environment?: "sandbox" | "production";
      consumerKey?: string;
      consumerSecret?: string;
      shortcode?: string;
      passkey?: string;
      callbackUrl?: string;
    } | null;

    if (!value?.enabled || !value.consumerKey || !value.shortcode) {
      throw new AppError(
        400,
        "DARAJA_NOT_CONFIGURED",
        "Enable M-Pesa STK in Settings → Daraja first, or use manual payment instructions.",
      );
    }

    cfg = {
      consumerKey: value.consumerKey!,
      consumerSecret: value.consumerSecret!,
      shortcode: value.shortcode!,
      passkey: value.passkey!,
      callbackUrl: value.callbackUrl!,
      environment: value.environment ?? "sandbox",
    };
  }

  const payment = await tx.payment.create({
    data: {
      storeId,
      orderId: input.orderId ?? null,
      purpose: input.purpose,
      method: "stk",
      status: "pending",
      amountKes: input.amountKes,
      phone: input.phone,
      accountReference: input.accountReference,
    },
  });

  try {
    const result = await initiateStkPush({
      phone: input.phone,
      amountKes: input.amountKes,
      accountReference: input.accountReference,
      description: input.description,
      callbackUrl: cfg.callbackUrl,
      consumerKey: cfg.consumerKey,
      consumerSecret: cfg.consumerSecret,
      shortcode: cfg.shortcode,
      passkey: cfg.passkey,
      environment: cfg.environment,
    });

    await tx.payment.update({
      where: { id: payment.id, storeId },
      data: {
        merchantRequestId: result.merchantRequestId,
        checkoutRequestId: result.checkoutRequestId,
      },
    });

    return {
      paymentId: payment.id,
      merchantRequestId: result.merchantRequestId,
      checkoutRequestId: result.checkoutRequestId,
      customerMessage: result.customerMessage,
    };
  } catch (err) {
    await tx.payment.update({
      where: { id: payment.id, storeId },
      data: {
        status: "failed",
        resultDesc: err instanceof Error ? err.message : "STK push failed",
      },
    });
    throw new AppError(
      502,
      "STK_PUSH_FAILED",
      "Could not initiate M-Pesa prompt. Please try again or use manual payment.",
    );
  }
}