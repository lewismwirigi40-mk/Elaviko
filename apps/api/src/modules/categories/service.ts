import type { TenantDb } from "@elaviko/db";
import { toSlug, ensureUniqueSlug } from "../../lib/slug.js";
import { AppError } from "../../plugins/error.js";

export async function listCategories(tx: TenantDb, storeId: string) {
  return tx.category.findMany({
    where: { storeId },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
}

export async function createCategory(
  tx: TenantDb,
  storeId: string,
  input: { name: string; slug?: string; sortOrder?: number; isActive?: boolean },
) {
  const baseSlug = input.slug?.trim() || toSlug(input.name);
  if (!baseSlug) {
    throw new AppError(400, "INVALID_SLUG", "Category name must contain letters or numbers");
  }

  const slug = await ensureUniqueSlug(baseSlug, async (candidate) => {
    const found = await tx.category.findUnique({
      where: { storeId_slug: { storeId, slug: candidate } },
    });
    return Boolean(found);
  });

  return tx.category.create({
    data: {
      storeId,
      name: input.name.trim(),
      slug,
      sortOrder: input.sortOrder ?? 0,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateCategory(
  tx: TenantDb,
  storeId: string,
  categoryId: string,
  input: { name?: string; slug?: string; sortOrder?: number; isActive?: boolean },
) {
  const existing = await tx.category.findUnique({
    where: { id: categoryId, storeId },
  });
  if (!existing) throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");

  let slug = existing.slug;
  if (input.slug && input.slug !== existing.slug) {
    const clean = toSlug(input.slug);
    slug = await ensureUniqueSlug(clean, async (candidate) => {
      const found = await tx.category.findUnique({
        where: { storeId_slug: { storeId, slug: candidate } },
      });
      return Boolean(found) && found?.id !== categoryId;
    });
  }

  return tx.category.update({
    where: { id: categoryId, storeId },
    data: {
      name: input.name?.trim(),
      slug,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    },
  });
}

export async function deleteCategory(tx: TenantDb, storeId: string, categoryId: string) {
  const existing = await tx.category.findUnique({
    where: { id: categoryId, storeId },
  });
  if (!existing) throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");

  await tx.product.updateMany({
    where: { categoryId, storeId },
    data: { categoryId: null },
  });
  await tx.category.delete({ where: { id: categoryId, storeId } });
  return { id: categoryId };
}