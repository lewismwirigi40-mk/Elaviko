import type { FastifyInstance } from "fastify";
import { companyStoreCheckoutSchema, signedDownloadVerifySchema } from "@elaviko/shared";
import {
  listCompanyDigitalProducts,
  checkoutCompanyDigitalProduct,
} from "./service.js";
import { verifySignedDownloadToken, issueSignedDownloadForOrder } from "./signed-links.js";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export default async function companyStoreRoutes(app: FastifyInstance) {
  app.get("/api/company-store/products", async (_req, reply) => {
    const result = await listCompanyDigitalProducts();
    return reply.send({ ok: true, ...result });
  });

  app.post("/api/company-store/checkout", async (req, reply) => {
    const body = companyStoreCheckoutSchema.parse(req.body);
    const result = await checkoutCompanyDigitalProduct(body);
    return reply.status(201).send({ ok: true, ...result });
  });

  app.post("/api/company-store/download/verify", async (req, reply) => {
    const body = signedDownloadVerifySchema.parse(req.body);
    const payload = verifySignedDownloadToken(body.token);

    const order = await serviceDb.digitalProductOrder.findUnique({
      where: { id: payload.orderId },
    });
    if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");

    const product = await serviceDb.digitalProduct.findUnique({
      where: { id: payload.productId },
    });
    if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");

    if (order.downloadCount >= product.maxDownloads) {
      throw new AppError(
        410,
        "DOWNLOAD_LIMIT_REACHED",
        "This download link has reached its maximum number of downloads.",
      );
    }

    await serviceDb.digitalProductOrder.update({
      where: { id: order.id },
      data: { downloadCount: { increment: 1 } },
    });

    return reply.send({
      ok: true,
      product: {
        id: product.id,
        title: product.title,
        fileName: product.fileName,
      },
      downloadsRemaining: Math.max(0, product.maxDownloads - order.downloadCount - 1),
    });
  });

  app.post("/api/company-store/orders/:id/release", async (req, reply) => {
    const { id } = req.params as { id: string };
    const link = await issueSignedDownloadForOrder(id);
    return reply.send({ ok: true, ...link });
  });
}