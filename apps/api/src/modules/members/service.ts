import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { normalizeKenyanPhone } from "../../lib/phone.js";

export async function listMembers(
  tx: TenantDb,
  storeId: string,
  query: { search?: string; page?: number; pageSize?: number },
) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));

  const where = {
    storeId,
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" as const } },
            { phone: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    tx.member.count({ where }),
    tx.member.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function createMember(
  tx: TenantDb,
  storeId: string,
  input: {
    name: string;
    phone: string;
    email?: string;
    discountPercentOverride?: number | null;
    notes?: string;
  },
) {
  const phone = normalizeKenyanPhone(input.phone);
  const existing = await tx.member.findUnique({
    where: { storeId_phone: { storeId, phone } },
  });
  if (existing) {
    throw new AppError(409, "MEMBER_EXISTS", "A member with this phone already exists");
  }

  return tx.member.create({
    data: {
      storeId,
      name: input.name.trim(),
      phone,
      email: input.email,
      discountPercentOverride: input.discountPercentOverride ?? null,
      notes: input.notes,
    },
  });
}

export async function updateMember(
  tx: TenantDb,
  storeId: string,
  memberId: string,
  input: Partial<{
    name: string;
    phone: string;
    email: string;
    discountPercentOverride: number | null;
    notes: string;
    isActive: boolean;
  }>,
) {
  const existing = await tx.member.findFirst({ where: { id: memberId, storeId } });
  if (!existing) throw new AppError(404, "MEMBER_NOT_FOUND", "Member not found");

  return tx.member.update({
    where: { id: memberId, storeId },
    data: {
      name: input.name?.trim(),
      phone: input.phone ? normalizeKenyanPhone(input.phone) : undefined,
      email: input.email,
      discountPercentOverride: input.discountPercentOverride,
      notes: input.notes,
      isActive: input.isActive,
    },
  });
}

export async function lookupMemberByPhone(tx: TenantDb, storeId: string, rawPhone: string) {
  const phone = normalizeKenyanPhone(rawPhone);
  return tx.member.findUnique({
    where: { storeId_phone: { storeId, phone } },
  });
}

export async function adjustLoyaltyPunches(
  tx: TenantDb,
  storeId: string,
  input: { memberId: string; delta: number; reason: string },
) {
  const member = await tx.member.findFirst({
    where: { id: input.memberId, storeId },
  });
  if (!member) throw new AppError(404, "MEMBER_NOT_FOUND", "Member not found");

  const next = Math.max(0, member.loyaltyPunches + input.delta);
  return tx.member.update({
    where: { id: member.id, storeId },
    data: { loyaltyPunches: next },
  });
}