import { TrustBadges } from "./TrustBadges";
import { LocationCards } from "./LocationCards";

export interface HotelLocation {
  name: string;
  open: string | null;
  close: string | null;
  closed: boolean;
}

export function HotelHero({
  storeName,
  tagline,
  about,
  heroImageUrl,
  primaryColor = "#0A5C36",
  trustBadges = [],
  locations = [],
}: {
  storeName: string;
  tagline?: string;
  about?: string;
  heroImageUrl?: string | null;
  primaryColor?: string;
  trustBadges?: string[];
  locations?: HotelLocation[];
}) {
  return (
    <section className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
      <div
        className="relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${primaryColor}ee, #0B130Eee)`,
        }}
      >
        {heroImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroImageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        )}
        <div className="relative mx-auto max-w-6xl px-4 py-14 text-white md:py-20">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
            {tagline ?? "Fresh food · Dine-in, pickup & delivery"}
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight md:text-5xl">
            {storeName}
          </h1>
          {about && <p className="mt-3 max-w-xl text-sm text-white/85 md:text-base">{about}</p>}
          {trustBadges.length > 0 && <TrustBadges badges={trustBadges} />}
        </div>
      </div>
      {locations.length > 0 && <LocationCards locations={locations} />}
    </section>
  );
}