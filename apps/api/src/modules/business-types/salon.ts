import type { TenantDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import type { TierSlug } from "@elaviko/shared";
import { TIER_SPEC } from "@elaviko/shared";

export async function salonCalendarView(
  tx: TenantDb,
  storeId: string,
  tier: TierSlug,
  opts: { from: string; to: string; providerStaffId?: string },
) {
  const allowedDays = TIER_SPEC[tier].perType.salon.calendarDays;
  const fromDate = new Date(opts.from);
  let toDate = new Date(opts.to);

  if (allowedDays !== null) {
    const maxTo = new Date(fromDate.getTime() + allowedDays * 24 * 60 * 60 * 1000);
    if (toDate > maxTo) toDate = maxTo;
  }

  const bookings = await tx.booking.findMany({
    where: {
      storeId,
      startsAt: { gte: fromDate, lte: toDate },
      ...(opts.providerStaffId ? { providerStaffId: opts.providerStaffId } : {}),
    },
    orderBy: { startsAt: "asc" },
    include: { serviceProduct: true },
  });

  const walkIns = await tx.queueTicket.findMany({
    where: { storeId, status: { in: ["waiting", "called", "in_service"] } },
    orderBy: { ticketNumber: "asc" },
  });

  return {
    from: fromDate.toISOString(),
    to: toDate.toISOString(),
    calendarDaysAllowed: allowedDays ?? "full",
    bookings,
    walkIns,
  };
}

export async function assignProvider(
  tx: TenantDb,
  storeId: string,
  tier: TierSlug,
  bookingId: string,
  providerStaffId: string,
) {
  if (!TIER_SPEC[tier].perType.salon.providerScheduling) {
    throw new AppError(
      403,
      "TIER_FEATURE_PROVIDER_SCHEDULING",
      "Provider scheduling is available from Basic plan upward.",
    );
  }
  const booking = await tx.booking.findFirst({ where: { id: bookingId, storeId } });
  if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");

  return tx.booking.update({
    where: { id: bookingId, storeId },
    data: { providerStaffId },
  });
}

export async function requestDeposit(
  tx: TenantDb,
  storeId: string,
  tier: TierSlug,
  bookingId: string,
  depositKes: number,
) {
  if (!TIER_SPEC[tier].perType.salon.deposits) {
    throw new AppError(
      403,
      "TIER_FEATURE_DEPOSITS",
      "Booking deposits are available from Basic plan upward.",
    );
  }
  const booking = await tx.booking.findFirst({ where: { id: bookingId, storeId } });
  if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");

  return tx.booking.update({
    where: { id: bookingId, storeId },
    data: { depositKes },
  });
}

export async function getSalonStats(tx: TenantDb, storeId: string, from: Date, to: Date) {
  const bookings = await tx.booking.findMany({
    where: { storeId, startsAt: { gte: from, lte: to } },
  });
  const noShows = bookings.filter((b) => b.status === "no_show").length;
  const completed = bookings.filter((b) => b.status === "completed").length;

  const hourCounts = new Map<number, number>();
  for (const b of bookings) {
    const hour = b.startsAt.getHours();
    hourCounts.set(hour, (hourCounts.get(hour) ?? 0) + 1);
  }
  const peakHours = Array.from(hourCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([hour, count]) => ({ hour, count }));

  return {
    totalBookings: bookings.length,
    completed,
    noShows,
    peakHours,
  };
}