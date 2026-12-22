"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatKes } from "@/lib/format";

export interface StorefrontProduct {
  id: string;
  name: string;
  slug: string;
  priceKes: number;
  compareAtPriceKes?: number | null;
  soldOut: boolean;
  images: Array<{ url: string }>;
  variants?: Array<{ id: string; name: string; priceKes: number; stockQty: number }>;
}

export function ProductCard({
  storeSlug,
  product,
  onAdd,
}: {
  storeSlug: string;
  product: StorefrontProduct;
  onAdd?: (product: StorefrontProduct) => void;
}) {
  const image = product.images[0]?.url;
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] transition hover:shadow-soft">
      <Link href={`/s/${storeSlug}/p/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={product.name} className="h-full w-full object-cover transition group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-[var(--fg-subtle)]">
            No image
          </div>
        )}
        {product.soldOut && (
          <span className="absolute left-2 top-2">
            <Badge variant="danger">Sold out</Badge>
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/s/${storeSlug}/p/${product.slug}`} className="text-sm font-semibold text-[var(--fg)] hover:text-[var(--primary)]">
          {product.name}
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-base font-bold text-[var(--primary)]">
            {formatKes(product.priceKes)}
          </span>
          {product.compareAtPriceKes && product.compareAtPriceKes > product.priceKes && (
            <span className="text-xs text-[var(--fg-subtle)] line-through">
              {formatKes(product.compareAtPriceKes)}
            </span>
          )}
        </div>
        {onAdd && (
          <button
            type="button"
            disabled={product.soldOut}
            onClick={() => onAdd(product)}
            className="mt-3 w-full rounded-xl bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {product.soldOut ? "Unavailable" : "Add to cart"}
          </button>
        )}
      </div>
    </div>
  );
}