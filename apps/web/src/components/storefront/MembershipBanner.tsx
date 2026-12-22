export interface MembershipBannerProps {
  enabled: boolean;
  discountPercent: number;
  storeName: string;
}

export function MembershipBanner({ enabled, discountPercent, storeName }: MembershipBannerProps) {
  if (!enabled) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-[var(--fg)]">
            {storeName} Members save {discountPercent}% on every order
          </p>
          <p className="text-xs text-[var(--fg-muted)]">
            Give your name and phone at checkout — no account needed.
          </p>
        </div>
        <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-bold text-[var(--accent-fg)]">
          Member discount {discountPercent}%
        </span>
      </div>
    </div>
  );
}