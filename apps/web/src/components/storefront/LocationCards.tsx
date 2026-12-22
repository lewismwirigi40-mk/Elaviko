export interface StoreLocation {
  name: string;
  open: string | null;
  close: string | null;
  closed: boolean;
}

export function LocationCards({ locations }: { locations: StoreLocation[] }) {
  if (locations.length === 0) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {locations.map((loc) => (
          <div
            key={loc.name}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--fg)]">{loc.name}</p>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  loc.closed
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {loc.closed ? "Closed" : "Open"}
              </span>
            </div>
            <p className="mt-2 text-xs text-[var(--fg-muted)]">
              {loc.closed
                ? "Closed today"
                : loc.open && loc.close
                  ? `${loc.open} – ${loc.close}`
                  : "Hours not set"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}