"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import {
  BookingWizard,
  type BookingService,
} from "@/components/storefront/BookingWizard";

export default function BookPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [services, setServices] = useState<BookingService[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void api
      .get<{
        ok: boolean;
        items: Array<{
          id: string;
          name: string;
          priceKes: number;
          durationMinutes: number | null;
          kind: string;
        }>;
      }>(`/api/storefront/${slug}/products?kind=service&pageSize=50`)
      .then((res) => {
        setServices(
          res.items.map((i) => ({
            id: i.id,
            name: i.name,
            priceKes: i.priceKes,
            durationMinutes: i.durationMinutes,
          })),
        );
      })
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-extrabold text-[var(--fg)]">Book a service</h1>
      <p className="mb-6 text-sm text-[var(--fg-muted)]">
        Pick a service, choose a date and time, and confirm your details.
      </p>
      {loading ? (
        <p className="text-sm text-[var(--fg-muted)]">Loading services...</p>
      ) : services.length === 0 ? (
        <p className="text-sm text-[var(--fg-muted)]">
          This store has no bookable services listed yet.
        </p>
      ) : (
        <BookingWizard storeSlug={slug} services={services} />
      )}
    </div>
  );
}