import type { TenantDb } from "@elaviko/db";
import type { CreateBookingInput } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export async function listBookings(
  tx: TenantDb,
  storeId: string,
  query: { from?: string; to?: string; status?: string; page?: number; pageSize?: number },
) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));

  const where = {
    storeId,
    ...(query.status ? { status: query.status as never } : {}),
    ...(query.from || query.to
      ? {
          startsAt: {
            ...(query.from ? { gte: new Date(query.from) } : {}),
            ...(query.to ? { lte: new Date(query.to) } : {}),
          },
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    tx.booking.count({ where }),
    tx.booking.findMany({
      where,
      orderBy: { startsAt: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { serviceProduct: true },
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function createBooking(
  tx: TenantDb,
  storeId: string,
  input: CreateBookingInput,
) {
  const service = await tx.product.findFirst({
    where: { id: input.serviceProductId, storeId },
  });
  if (!service) throw new AppError(404, "SERVICE_NOT_FOUND", "Service product not found");

  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(startsAt.getTime() + input.durationMinutes * 60 * 1000);

  if (input.providerStaffId) {
    const conflict = await tx.booking.findFirst({
      where: {
        storeId,
        providerStaffId: input.providerStaffId,
        status: { in: ["pending", "confirmed", "arrived", "in_progress"] },
        startsAt: { lt: endsAt },
      },
    });
    if (
      conflict &&
      conflict.startsAt.getTime() < endsAt.getTime() &&
      conflict.startsAt.getTime() +
        conflict.durationMinutes * 60 * 1000 >
        startsAt.getTime()
    ) {
      throw new AppError(409, "PROVIDER_BUSY", "This provider already has a booking at that time");
    }
  }

  const customerPhone = input.customerPhone.trim();
  let customerId: string | null = null;
  const existingCustomer = await tx.customer.findUnique({
    where: { storeId_phone: { storeId, phone: customerPhone } },
  });
  if (existingCustomer) {
    customerId = existingCustomer.id;
  } else {
    const createdCustomer = await tx.customer.create({
      data: { storeId, phone: customerPhone, name: input.customerName.trim() },
    });
    customerId = createdCustomer.id;
  }

  return tx.booking.create({
    data: {
      storeId,
      customerId,
      serviceProductId: input.serviceProductId,
      providerStaffId: input.providerStaffId ?? null,
      customerName: input.customerName.trim(),
      customerPhone,
      startsAt,
      durationMinutes: input.durationMinutes,
      depositKes: input.depositKes,
      notes: input.notes,
      status: "pending",
    },
    include: { serviceProduct: true },
  });
}

export async function updateBookingStatus(
  tx: TenantDb,
  storeId: string,
  bookingId: string,
  status: string,
  reason?: string,
) {
  const booking = await tx.booking.findFirst({ where: { id: bookingId, storeId } });
  if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");

  return tx.booking.update({
    where: { id: bookingId, storeId },
    data: {
      status: status as never,
      cancelReason: status === "cancelled" ? (reason ?? "Cancelled") : undefined,
    },
  });
}