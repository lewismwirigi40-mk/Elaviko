import { createHmac, timingSafeEqual } from "node:crypto";
import { config } from "../../config.js";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export interface SignedDownloadPayload {
  orderId: string;
  productId: string;
  exp: number;
}

function sign(data: string): string {
  return createHmac("sha256", config.SESSION_SECRET).update(data).digest("base64url");
}

export function createSignedDownloadToken(payload: SignedDownloadPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = sign(body);
  return `${body}.${sig}`;
}

export function verifySignedDownloadToken(token: string): SignedDownloadPayload {
  const [body, sig] = token.split(".");
  if (!body || !sig) throw new AppError(400, "INVALID_TOKEN", "Invalid download token");

  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new AppError(403, "INVALID_TOKEN", "Download link signature mismatch");
  }

  const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SignedDownloadPayload;
  if (!payload.exp || payload.exp < Date.now()) {
    throw new AppError(410, "TOKEN_EXPIRED", "Download link has expired");
  }
  return payload;
}

export async function issueSignedDownloadForOrder(orderId: string) {
  const order = await serviceDb.digitalProductOrder.findUnique({
    where: { id: orderId },
  });
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Digital order not found");
  if (order.status !== "paid" && order.status !== "link_sent") {
    throw new AppError(402, "PAYMENT_REQUIRED", "Payment must be confirmed before release");
  }

  const product = await serviceDb.digitalProduct.findUnique({
    where: { id: order.productId },
  });
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Digital product not found");

  const exp = Date.now() + product.linkTtlHours * 60 * 60 * 1000;
  const token = createSignedDownloadToken({
    orderId: order.id,
    productId: product.id,
    exp,
  });

  await serviceDb.digitalProductOrder.update({
    where: { id: order.id },
    data: {
      signedToken: token,
      tokenExpiresAt: new Date(exp),
      status: "link_sent",
    },
  });

  return {
    token,
    downloadUrl: `${config.WEB_URL}/company/download/${token}`,
    expiresAt: new Date(exp),
    maxDownloads: product.maxDownloads,
  };
}
