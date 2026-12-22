import { serviceDb } from "@elaviko/db";
import { createManualSchema, updateManualSchema, publishManualSchema } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";
import { publishManualNotification } from "../manuals/service.js";

export async function listAdminManuals() {
  return serviceDb.manual.findMany({ orderBy: [{ chapterKey: "asc" }] });
}

export async function createAdminManual(input: unknown, actorId: string) {
  const body = createManualSchema.parse(input);

  const existing = await serviceDb.manual.findUnique({ where: { slug: body.slug } });
  if (existing) throw new AppError(409, "MANUAL_EXISTS", "A manual with this slug already exists");

  const manual = await serviceDb.manual.create({
    data: {
      slug: body.slug,
      title: body.title,
      chapterKey: body.chapterKey,
      version: body.version,
      summary: body.summary,
      contentMarkdown: body.contentMarkdown,
      scope: body.scope as object,
      extraLinks: body.extraLinks as object,
      isPublished: body.isPublished,
      publishedAt: body.isPublished ? new Date() : null,
    },
  });

  await logAdminAction("admin.manual.create", manual.id, actorId, {
    slug: manual.slug,
    version: manual.version,
  });

  return manual;
}

export async function updateAdminManual(manualId: string, input: unknown, actorId: string) {
  const body = updateManualSchema.parse(input);
  const existing = await serviceDb.manual.findUnique({ where: { id: manualId } });
  if (!existing) throw new AppError(404, "MANUAL_NOT_FOUND", "Manual not found");

  const manual = await serviceDb.manual.update({
    where: { id: manualId },
    data: {
      title: body.title,
      version: body.version,
      summary: body.summary,
      contentMarkdown: body.contentMarkdown,
      scope: body.scope as object | undefined,
      extraLinks: body.extraLinks as object | undefined,
      isPublished: body.isPublished,
      publishedAt:
        body.isPublished && !existing.publishedAt ? new Date() : existing.publishedAt,
    },
  });

  await logAdminAction("admin.manual.update", manual.id, actorId, {
    slug: manual.slug,
    version: manual.version,
  });

  return manual;
}

export async function publishAdminManual(input: unknown, actorId: string) {
  const body = publishManualSchema.parse(input);
  const manual = await serviceDb.manual.findUnique({ where: { id: body.manualId } });
  if (!manual) throw new AppError(404, "MANUAL_NOT_FOUND", "Manual not found");

  const updated = await serviceDb.manual.update({
    where: { id: manual.id },
    data: { isPublished: true, publishedAt: manual.publishedAt ?? new Date() },
  });

  if (body.notifyVendors) {
    await publishManualNotification(manual.id, manual.title, manual.version);
  }

  await logAdminAction("admin.manual.publish", manual.id, actorId, {
    notifyVendors: body.notifyVendors,
  });

  return updated;
}

async function logAdminAction(
  action: string,
  entityId: string,
  actorId: string,
  after: object,
) {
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
        entityType: "Manual",
        entityId,
        after,
      },
    });
  }
}
