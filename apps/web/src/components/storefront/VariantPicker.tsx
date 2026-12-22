export interface VariantOption {
  id: string;
  name: string;
  priceKes: number;
  stockQty: number;
}

export function VariantPicker({
  variants,
  selectedId,
  onSelect,
}: {
  variants: VariantOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (variants.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {variants.map((v) => {
        const disabled = v.stockQty <= 0;
        const active = selectedId === v.id;
        return (
          <button
            key={v.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(v.id)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              active
                ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]"
                : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)]"
            } ${disabled ? "cursor-not-allowed opacity-40 line-through" : ""}`}
          >
            {v.name}
          </button>
        );
      })}
    </div>
  );
}