import Link from "next/link";

export interface PublicHeroData {
  heroEyebrow?: string | null;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel?: string | null;
  secondaryCtaUrl?: string | null;
  trustBadges: string[];
  counters: Array<{ label: string; value: string }>;
}

export function Hero({ data }: { data: PublicHeroData }) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] dark:opacity-[0.12]" style={{ background: "radial-gradient(circle at 15% 25%, #0A5C36, transparent 45%), radial-gradient(circle at 85% 75%, #D4AF37, transparent 40%)" }} />
      <div className="relative mx-auto max-w-6xl px-4 py-16 text-center md:py-24">
        {data.heroEyebrow && (
          <span className="inline-block rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1 text-xs font-semibold text-[var(--primary)]">
            {data.heroEyebrow}
          </span>
        )}
        <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-[var(--fg)] md:text-6xl">
          {data.heroHeadline}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] md:text-lg">
          {data.heroSubheadline}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={data.primaryCtaUrl}
            className="inline-flex h-12 items-center rounded-xl bg-[var(--primary)] px-7 text-sm font-bold text-[var(--primary-fg)] shadow-sm transition hover:bg-[var(--primary-hover)]"
          >
            {data.primaryCtaLabel}
          </Link>
          {data.secondaryCtaLabel && data.secondaryCtaUrl && (
            <Link
              href={data.secondaryCtaUrl}
              className="inline-flex h-12 items-center rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-7 text-sm font-semibold text-[var(--fg)] transition hover:bg-[var(--bg-subtle)]"
            >
              {data.secondaryCtaLabel}
            </Link>
          )}
        </div>

        {data.trustBadges.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {data.trustBadges.map((b) => (
              <span
                key={b}
                className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--fg-muted)]"
              >
                ✓ {b}
              </span>
            ))}
          </div>
        )}

        {data.counters.length > 0 && (
          <div className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
            {data.counters.map((c) => (
              <div
                key={c.label}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
              >
                <p className="text-2xl font-extrabold text-[var(--primary)]">{c.value}</p>
                <p className="mt-1 text-xs font-medium text-[var(--fg-muted)]">{c.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}