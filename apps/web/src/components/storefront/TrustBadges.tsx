export function TrustBadges({ badges }: { badges: string[] }) {
  if (badges.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {badges.map((b) => (
        <span
          key={b}
          className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur"
        >
          ✓ {b}
        </span>
      ))}
    </div>
  );
}