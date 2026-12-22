export interface HeroProps {
  storeName: string;
  tagline?: string;
  about?: string;
  heroImageUrl?: string | null;
  primaryColor?: string;
  accentColor?: string;
}

export function Hero({
  storeName,
  tagline,
  about,
  heroImageUrl,
  primaryColor = "#0A5C36",
  accentColor = "#D4AF37",
}: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg-elevated)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          background: `radial-gradient(circle at 20% 20%, ${primaryColor}, transparent 45%), radial-gradient(circle at 80% 80%, ${accentColor}, transparent 40%)`,
        }}
      />
      <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2 md:items-center md:py-16">
        <div>
          <span
            className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-white"
            style={{ backgroundColor: primaryColor }}
          >
            {tagline ?? "Order online · Pay with M-Pesa"}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[var(--fg)] md:text-4xl">
            {storeName}
          </h1>
          {about && (
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--fg-muted)] md:text-base">
              {about}
            </p>
          )}
        </div>
        {heroImageUrl && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--border)] shadow-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImageUrl}
              alt={storeName}
              className="h-full w-full object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}