export interface LiveSummaryRow {
  label: string;
  value: string;
}

export function LiveSummary({
  title,
  rows,
  footer,
}: {
  title: string;
  rows: LiveSummaryRow[];
  footer?: string;
}) {
  return (
    <aside className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 lg:sticky lg:top-20">
      <h2 className="mb-4 text-base font-bold text-[var(--fg)]">{title}</h2>
      <dl className="space-y-2.5 text-sm">
        {rows.map((r, i) => (
          <div key={i} className="flex justify-between gap-3">
            <dt className="text-[var(--fg-muted)]">{r.label}</dt>
            <dd className="text-right font-semibold text-[var(--fg)]">{r.value}</dd>
          </div>
        ))}
      </dl>
      {footer && (
        <p className="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--fg-muted)]">
          {footer}
        </p>
      )}
    </aside>
  );
}