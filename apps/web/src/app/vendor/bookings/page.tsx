"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  BookingCalendar,
  type BookingRow,
} from "@/components/vendor/BookingCalendar";

export default function VendorBookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; items: BookingRow[] }>("/api/bookings?pageSize=100")
      .then((res) => setBookings(res.items));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Bookings</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Confirm appointments, track no-shows, and manage provider schedules.
        </p>
      </div>
      <BookingCalendar bookings={bookings} onRefresh={load} />
    </div>
  );
}