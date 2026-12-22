export interface PublicTestimonial {
  id: string;
  authorName: string;
  businessName: string | null;
  locationText: string | null;
  quote: string;
  rating: number;
}

export function Testimonials({ items }: { items: PublicTestimonial[] }) {
  const published = items.filter((t) => Boolean(t.quote));
  if (published.length === 0) return null;

  return (
    <section className="border-t border-[var(--border)] bg-[var(--bg-subtle)]/40 py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
            Real businesses on Elaviko
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-[var(--fg)]">
            Built for Kenyan &amp; East African SMEs
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {published.map((t) => (
            <figure
              key={t.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-soft"
            >
              <div>
                <div className="flex gap-0.5 text-[var(--accent)]">
                  {Array.from({ length: Math.max(1, Math.min(5, t.rating)) }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>
                <blockquote className="mt-3 text-sm leading-relaxed text-[var(--fg)]">
                  “{t.quote}”
                </blockquote>
              </div>
              <figcaption className="mt-5 border-t border-[var(--border)] pt-3">
                <p className="text-sm font-bold text-[var(--fg)]">{t.authorName}</p>
                <p className="text-xs text-[var(--fg-muted)]">
                  {[t.businessName, t.locationText].filter(Boolean).join(" · ")}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}