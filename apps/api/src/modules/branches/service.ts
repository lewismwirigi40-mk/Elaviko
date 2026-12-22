import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { TIER_SPEC, type TierSlug } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export async function listBranches(tx: TenantDb, storeId: string) {
  return tx.branch.findMany({
    where: { storeId },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
    include: { _count: { select: { users: true, orders: true } } },
  });
}

export async function createBranch(
  tx: TenantDb,
  storeId: string,
  input: { name: string; locationText?: string; phone?: string },
) {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: { tierSlug: true, extraBranchesPurchased: true },
  });
  const tier = (store?.tierSlug ?? "free") as TierSlug;
  const included = TIER_SPEC[tier].branches;
  const purchased = store?.extraBranchesPurchased ?? 0;

  if (included !== null) {
    const count = await tx.branch.count({ where: { storeId } });
    if (count >= included + purchased) {
      throw new AppError(
        403,
        "TIER_LIMIT_BRANCHES",
        `Your ${tier} plan includes ${included} branch(es). Add extra branches in Billing.`,
      );
    }
  }

  return tx.branch.create({
    data: {
      storeId,
      name: input.name.trim(),
      locationText: input.locationText?.trim(),
      phone: input.phone?.trim(),
      isPrimary: false,
    },
  });
}

export async function updateBranch(
  tx: TenantDb,
  storeId: string,
  branchId: string,
  input: Partial<{ name: string; locationText: string; phone: string; isPrimary: boolean }>,
) {
  const existing = await tx.branch.findFirst({ where: { id: branchId, storeId } });
  if (!existing) throw new AppError(404, "BRANCH_NOT_FOUND", "Branch not found");

  if (input.isPrimary === true && !existing.isPrimary) {
    await tx.branch.updateMany({
      where: { storeId, isPrimary: true },
      data: { isPrimary: false },
    });
  }

  return tx.branch.update({
    where: { id: branchId, storeId },
    data: {
      name: input.name?.trim(),
      locationText: input.locationText?.trim(),
      phone: input.phone?.trim(),
      isPrimary: input.isPrimary,
    },
  });
}

export async function deleteBranch(tx: TenantDb, storeId: string, branchId: string) {
  const existing = await tx.branch.findFirst({ where: { id: branchId, storeId } });
  if (!existing) throw new AppError(404, "BRANCH_NOT_FOUND", "Branch not found");
  if (existing.isPrimary) {
    throw new AppError(400, "CANNOT_DELETE_PRIMARY", "Cannot delete the primary branch");
  }
  await tx.branch.delete({ where: { id: branchId, storeId } });
  return { id: branchId };
}