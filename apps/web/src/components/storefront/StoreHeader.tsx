"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";

export interface StoreHeaderProps {
  slug: string;
  name: string;
  logoUrl?: string | null;
  primaryColor?: string;
  tagline?: string;
  cartCount?: number;
  onCartClick?: () => void;
}

export function StoreHeader({
  slug,
  name,
  logoUrl,
  primaryColor = "#0A5C36",
  tagline,
  cartCount = 0,
  onCartClick,
}: StoreHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={`/s/${slug}`} className="flex items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={name} className="h-10 w-10 rounded-xl object-cover" />
          ) : (
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-base font-bold leading-tight text-[var(--fg)]">{name}</p>
            {tagline && (
              <p className="text-xs text-[var(--fg-muted)]">{tagline}</p>
            )}
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          {onCartClick && (
            <button
              type="button"
              onClick={onCartClick}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--bg-subtle)]"
            >
              Cart
              {cartCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-bold text-[var(--primary-fg)]">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}