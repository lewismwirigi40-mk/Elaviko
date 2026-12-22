import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export async function listQueue(tx: TenantDb, storeId: string) {
  return tx.queueTicket.findMany({
    where: { storeId, status: { in: ["waiting", "called", "in_service"] } },
    orderBy: { ticketNumber: "asc" },
    include: { serviceProduct: true },
  });
}

export async function createQueueTicket(
  tx: TenantDb,
  storeId: string,
  input: {
    customerName: string;
    customerPhone: string;
    serviceProductId?: string | null;
    providerStaffId?: string | null;
  },
) {
  const last = await tx.queueTicket.findFirst({
    where: { storeId },
    orderBy: { ticketNumber: "desc" },
    select: { ticketNumber: true },
  });
  const ticketNumber = (last?.ticketNumber ?? 0) + 1;

  return tx.queueTicket.create({
    data: {
      storeId,
      ticketNumber,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      serviceProductId: input.serviceProductId ?? null,
      providerStaffId: input.providerStaffId ?? null,
      status: "waiting",
    },
    include: { serviceProduct: true },
  });
}

export async function updateQueueStatus(
  tx: TenantDb,
  storeId: string,
  ticketId: string,
  status: "waiting" | "called" | "in_service" | "completed" | "cancelled",
) {
  const ticket = await tx.queueTicket.findFirst({ where: { id: ticketId, storeId } });
  if (!ticket) throw new AppError(404, "TICKET_NOT_FOUND", "Queue ticket not found");

  return tx.queueTicket.update({
    where: { id: ticketId, storeId },
    data: {
      status,
      calledAt: status === "called" ? new Date() : undefined,
      completedAt: status === "completed" ? new Date() : undefined,
    },
  });
}