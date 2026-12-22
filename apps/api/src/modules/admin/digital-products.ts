import { serviceDb } from "@elaviko/db";
import { adminDigitalProductSchema } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";
import { issueSignedDownloadForOrder } from "../company-store/signed-links.js";

export async function listAdminDigitalProducts() {
  return serviceDb.digitalProduct.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function createAdminDigitalProduct(input: unknown, actorId: string) {
  const body = adminDigitalProductSchema.parse(input);
  const existing = await serviceDb.digitalProduct.findUnique({ where: { slug: body.slug } });
  if (existing) {
    throw new AppError(409, "DIGITAL_PRODUCT_EXISTS", "A digital product with this slug already exists");
  }

  const product = await serviceDb.digitalProduct.create({
    data: {
      slug: body.slug,
      title: body.title,
      description: body.description,
      priceKes: body.priceKes,
      fileName: body.fileName,
      storagePath: body.storagePath,
      linkTtlHours: body.linkTtlHours,
      maxDownloads: body.maxDownloads,
      isActive: body.isActive,
    },
  });

  await logAdmin("admin.digital_product.create", product.id, actorId, {
    slug: product.slug,
    priceKes: product.priceKes,
  });

  return product;
}

export async function updateAdminDigitalProduct(
  productId: string,
  input: unknown,
  actorId: string,
) {
  const body = adminDigitalProductSchema.partial().parse(input);
  const existing = await serviceDb.digitalProduct.findUnique({ where: { id: productId } });
  if (!existing) throw new AppError(404, "DIGITAL_PRODUCT_NOT_FOUND", "Digital product not found");

  const updated = await serviceDb.digitalProduct.update({
    where: { id: productId },
    data: {
      slug: body.slug,
      title: body.title,
      description: body.description,
      priceKes: body.priceKes,
      fileName: body.fileName,
      storagePath: body.storagePath,
      linkTtlHours: body.linkTtlHours,
      maxDownloads: body.maxDownloads,
      isActive: body.isActive,
    },
  });

  await logAdmin("admin.digital_product.update", updated.id, actorId, {
    slug: updated.slug,
  });

  return updated;
}

export async function listDigitalProductOrders() {
  return serviceDb.digitalProductOrder.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function adminConfirmDigitalOrderPaid(orderId: string, actorId: string) {
  const order = await serviceDb.digitalProductOrder.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Digital order not found");

  await serviceDb.digitalProductOrder.update({
    where: { id: orderId },
    data: { status: "paid" },
  });

  const link = await issueSignedDownloadForOrder(orderId);

  await logAdmin("admin.digital_order.confirm_paid", orderId, actorId, {
    customerEmail: order.customerEmail,
    downloadUrl: link.downloadUrl,
  });

  return { ok: true, orderId, link };
}

async function logAdmin(action: string, entityId: string, actorId: string, after: object) {
  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });
  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorId,
        actorType: "admin",
        action,
        entityType: "DigitalProduct",
        entityId,
        after,
      },
    });
  }
}
