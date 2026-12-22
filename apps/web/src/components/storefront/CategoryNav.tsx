"use client";

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

export function CategoryNav({
  categories,
  activeSlug,
  onSelect,
}: {
  categories: CategoryItem[];
  activeSlug: string | null;
  onSelect: (slug: string | null) => void;
}) {
  return (
    <nav className="mx-auto max-w-6xl overflow-x-auto px-4 py-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onSelect(null)}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            activeSlug === null
              ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]"
              : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.slug)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              activeSlug === cat.slug
                ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]"
                : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </nav>
  );
}