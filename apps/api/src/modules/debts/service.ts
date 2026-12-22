import type { TenantDb } from "@elaviko/db";
import type { CreateDebtInput, ClearDebtInput } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";
import { normalizeKenyanPhone } from "../../lib/phone.js";
import { computeAging } from "./aging.js";

export async function listDebts(
  tx: TenantDb,
  storeId: string,
  query: {
    status?: "open" | "partial" | "cleared" | "all";
    search?: string;
    page?: number;
    pageSize?: number;
  },
) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));
  const status = query.status ?? "open";

  const where = {
    storeId,
    ...(status !== "all" ? { status: status as never } : {}),
    ...(query.search
      ? {
          OR: [
            { customerName: { contains: query.search, mode: "insensitive" as const } },
            { customerPhone: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items, allOpen] = await Promise.all([
    tx.debt.count({ where }),
    tx.debt.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { logs: { orderBy: { createdAt: "desc" } } },
    }),
    tx.debt.findMany({
      where: { storeId, status: { in: ["open", "partial"] } },
      select: { amountKes: true, paidKes: true, createdAt: true },
    }),
  ]);

  const aging = computeAging(allOpen);

  return { items, page, pageSize, total, aging };
}

export async function createDebt(
  tx: TenantDb,
  storeId: string,
  actorId: string,
  input: CreateDebtInput,
) {
  const phone = normalizeKenyanPhone(input.customerPhone);
  const debt = await tx.debt.create({
    data: {
      storeId,
      memberId: input.memberId ?? null,
      customerName: input.customerName.trim(),
      customerPhone: phone,
      amountKes: input.amountKes,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      note: input.note,
      status: "open",
    },
  });

  await tx.auditLog.create({
    data: {
      storeId,
      actorId,
      actorType: "vendor_user",
      action: "debt.created",
      entityType: "Debt",
      entityId: debt.id,
      after: { amountKes: debt.amountKes, customerPhone: phone },
    },
  });

  return debt;
}

export async function clearDebt(
  tx: TenantDb,
  storeId: string,
  actorId: string,
  debtId: string,
  input: ClearDebtInput,
) {
  const debt = await tx.debt.findFirst({ where: { id: debtId, storeId } });
  if (!debt) throw new AppError(404, "DEBT_NOT_FOUND", "Debt not found");

  const remaining = debt.amountKes - debt.paidKes;
  if (input.amountKes > remaining) {
    throw new AppError(
      400,
      "OVERPAYMENT",
      `Amount exceeds remaining balance of ${remaining} KES`,
    );
  }

  const nextPaid = debt.paidKes + input.amountKes;
  const nextStatus = nextPaid >= debt.amountKes ? "cleared" : "partial";

  const updatedDebt = await tx.debt.update({
    where: { id: debt.id, storeId },
    data: { paidKes: nextPaid, status: nextStatus },
  });

  const log = await tx.debtLog.create({
    data: {
      storeId,
      debtId: debt.id,
      amountKes: input.amountKes,
      method: input.method,
      reference: input.reference,
      reason: input.reason,
      actorId,
    },
  });

  await tx.auditLog.create({
    data: {
      storeId,
      actorId,
      actorType: "vendor_user",
      action: "debt.cleared",
      entityType: "Debt",
      entityId: debt.id,
      before: { paidKes: debt.paidKes, status: debt.status },
      after: { paidKes: updatedDebt.paidKes, status: updatedDebt.status },
    },
  });

  return { debt: updatedDebt, log };
}