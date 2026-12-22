import type { StaffRole } from "@elaviko/shared";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export const ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  owner: ["*"],
  manager: [
    "orders:*",
    "bookings:*",
    "products:*",
    "categories:*",
    "members:*",
    "debts:*",
    "sheets:*",
    "reports:*",
    "queue:*",
    "kitchen:*",
    "cashier:*",
    "staff:read",
    "branches:read",
    "settings:read",
  ],
  cashier: [
    "orders:create",
    "orders:read",
    "orders:transition",
    "payments:create",
    "payments:read",
    "debts:*",
    "bookings:read",
    "members:read",
    "members:create",
    "queue:read",
    "queue:update",
  ],
  kitchen: ["kitchen:*", "orders:read", "orders:transition"],
  accountant: [
    "reports:read",
    "payments:read",
    "orders:read",
    "debts:read",
    "sheets:read",
  ],
};

export function hasPermission(role: StaffRole, permission: string): boolean {
  const allowed = ROLE_PERMISSIONS[role] ?? [];
  if (allowed.includes("*")) return true;
  for (const p of allowed) {
    if (p === permission) return true;
    if (p.endsWith(":*")) {
      const prefix = p.slice(0, -2);
      if (permission.startsWith(`${prefix}:`)) return true;
    }
  }
  return false;
}

export function assertPermission(role: StaffRole, permission: string): void {
  if (!hasPermission(role, permission)) {
    throw new AppError(403, "FORBIDDEN", `Role ${role} is not allowed to ${permission}`);
  }
}

export async function isRoleEnabledForStore(role: StaffRole): Promise<boolean> {
  if (role !== "kitchen" && role !== "accountant") return true;
  const flagKey = role === "kitchen" ? "role_kitchen" : "role_accountant";
  const flag = await serviceDb.featureFlag.findUnique({ where: { key: flagKey } });
  if (!flag) return false;
  return flag.enabledForAll;
}