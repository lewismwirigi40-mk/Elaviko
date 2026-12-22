import Link from "next/link";

export interface StoreFooterProps {
  storeSlug: string;
  storeName: string;
  locationText?: string | null;
  phone?: string | null;
  whatsappNumber?: string | null;
  socials?: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    x?: string;
  };
  hoursSummary?: string;
}

export function StoreFooter({
  storeSlug,
  storeName,
  locationText,
  phone,
  whatsappNumber,
  socials,
  hoursSummary,
}: StoreFooterProps) {
  const wa = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`
    : null;

  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-base font-bold text-[var(--fg)]">{storeName}</p>
          {locationText && (
            <p className="mt-1 text-xs text-[var(--fg-muted)]">{locationText}</p>
          )}
          {hoursSummary && (
            <p className="mt-2 text-xs text-[var(--fg-muted)]">{hoursSummary}</p>
          )}
        </div>

        <div className="space-y-1 text-xs">
          {phone && (
            <a href={`tel:${phone}`} className="block text-[var(--fg-muted)] hover:text-[var(--primary)]">
              Call {phone}
            </a>
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className="block text-[var(--fg-muted)] hover:text-[var(--primary)]"
            >
              WhatsApp us
            </a>
          )}
          {locationText && (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationText)}`}
              target="_blank"
              rel="noreferrer"
              className="block text-[var(--fg-muted)] hover:text-[var(--primary)]"
            >
              Get directions
            </a>
          )}
          <Link href={`/s/${storeSlug}/book`} className="block text-[var(--fg-muted)] hover:text-[var(--primary)]">
            Book a service
          </Link>
        </div>

        <div className="space-y-1 text-xs">
          {socials?.instagram && (
            <a href={socials.instagram} target="_blank" rel="noreferrer" className="block text-[var(--fg-muted)] hover:text-[var(--primary)]">
              Instagram
            </a>
          )}
          {socials?.facebook && (
            <a href={socials.facebook} target="_blank" rel="noreferrer" className="block text-[var(--fg-muted)] hover:text-[var(--primary)]">
              Facebook
            </a>
          )}
          {socials?.tiktok && (
            <a href={socials.tiktok} target="_blank" rel="noreferrer" className="block text-[var(--fg-muted)] hover:text-[var(--primary)]">
              TikTok
            </a>
          )}
          {socials?.x && (
            <a href={socials.x} target="_blank" rel="noreferrer" className="block text-[var(--fg-muted)] hover:text-[var(--primary)]">
              X
            </a>
          )}
        </div>
      </div>
      <div className="border-t border-[var(--border)] px-4 py-4 text-center text-[11px] text-[var(--fg-subtle)]">
        {storeName} · Sell. Manage. Grow.
      </div>
    </footer>
  );
}