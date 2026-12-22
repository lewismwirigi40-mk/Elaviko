import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { TIER_SPEC, type TierSlug, type StaffRole } from "@elaviko/shared";
import { hashPassword } from "../../lib/argon.js";
import { AppError } from "../../plugins/error.js";
import { assertPermission, isRoleEnabledForStore } from "./permissions.js";

export async function listStaff(tx: TenantDb, storeId: string) {
  return tx.vendorUser.findMany({
    where: { storeId },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      branchId: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });
}

export async function createStaff(
  tx: TenantDb,
  storeId: string,
  actorRole: StaffRole,
  input: {
    email: string;
    name: string;
    password: string;
    role: StaffRole;
    branchId?: string | null;
  },
) {
  assertPermission(actorRole, "staff:create");

  if (!(await isRoleEnabledForStore(input.role))) {
    throw new AppError(
      400,
      "ROLE_DISABLED",
      `The ${input.role} role is not enabled on this platform yet`,
    );
  }

  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: { tierSlug: true },
  });
  const tier = (store?.tierSlug ?? "free") as TierSlug;
  const maxStaff = TIER_SPEC[tier].staffTotal;
  if (maxStaff !== null) {
    const count = await tx.vendorUser.count({ where: { storeId, isActive: true } });
    if (count >= maxStaff) {
      throw new AppError(
        403,
        "TIER_LIMIT_STAFF",
        `Your ${tier} plan allows up to ${maxStaff} staff account(s).`,
      );
    }
  }

  const email = input.email.trim().toLowerCase();
  const existing = await serviceDb.vendorUser.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "EMAIL_IN_USE", "Email is already registered");
  }

  const passwordHash = await hashPassword(input.password);

  return tx.vendorUser.create({
    data: {
      storeId,
      branchId: input.branchId ?? null,
      email,
      name: input.name.trim(),
      role: input.role,
      passwordHash,
      emailVerifiedAt: new Date(),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      branchId: true,
      createdAt: true,
    },
  });
}

export async function updateStaff(
  tx: TenantDb,
  storeId: string,
  actorRole: StaffRole,
  staffId: string,
  input: Partial<{ name: string; role: StaffRole; branchId: string | null; isActive: boolean }>,
) {
  assertPermission(actorRole, "staff:update");

  const target = await tx.vendorUser.findFirst({ where: { id: staffId, storeId } });
  if (!target) throw new AppError(404, "STAFF_NOT_FOUND", "Staff member not found");

  if (target.role === "owner" && input.isActive === false) {
    throw new AppError(400, "CANNOT_DEACTIVATE_OWNER", "The store owner cannot be deactivated");
  }

  if (input.role && !(await isRoleEnabledForStore(input.role))) {
    throw new AppError(400, "ROLE_DISABLED", `Role ${input.role} is not enabled`);
  }

  return tx.vendorUser.update({
    where: { id: staffId, storeId },
    data: {
      name: input.name?.trim(),
      role: input.role,
      branchId: input.branchId,
      isActive: input.isActive,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      branchId: true,
      isActive: true,
    },
  });
}

export async function deactivateStaff(
  tx: TenantDb,
  storeId: string,
  actorRole: StaffRole,
  staffId: string,
) {
  assertPermission(actorRole, "staff:update");
  const target = await tx.vendorUser.findFirst({ where: { id: staffId, storeId } });
  if (!target) throw new AppError(404, "STAFF_NOT_FOUND", "Staff member not found");
  if (target.role === "owner") {
    throw new AppError(400, "CANNOT_DEACTIVATE_OWNER", "The store owner cannot be deactivated");
  }

  await tx.vendorUser.update({
    where: { id: staffId, storeId },
    data: { isActive: false },
  });
  return { id: staffId };
}