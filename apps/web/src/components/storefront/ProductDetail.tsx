"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatKes } from "@/lib/format";

export interface ProductDetailData {
  id: string;
  name: string;
  slug: string;
  kind: string;
  description: string | null;
  priceKes: number;
  compareAtPriceKes: number | null;
  soldOut: boolean;
  durationMinutes: number | null;
  prepTimeMinutes: number | null;
  images: Array<{ url: string }>;
  variants: Array<{ id: string; name: string; priceKes: number; stockQty: number }>;
}

export function ProductDetail({
  product,
  onAdd,
  onBook,
}: {
  product: ProductDetailData;
  onAdd: (variantId: string | null, quantity: number) => void;
  onBook?: (variantId: string | null) => void;
}) {
  const [activeImage, setActiveImage] = useState(0);
  const [variantId, setVariantId] = useState<string | null>(
    product.variants[0]?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);

  const selectedVariant =
    product.variants.find((v) => v.id === variantId) ?? null;
  const price = selectedVariant?.priceKes ?? product.priceKes;
  const compareAt = product.compareAtPriceKes;
  const outOfStock =
    product.soldOut || (selectedVariant ? selectedVariant.stockQty <= 0 : false);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <div className="aspect-square overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--bg-subtle)]">
          {product.images[activeImage] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[activeImage]!.url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[var(--fg-subtle)]">
              No image
            </div>
          )}
        </div>
        {product.images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {product.images.map((img, idx) => (
              <button
                key={img.url}
                type="button"
                onClick={() => setActiveImage(idx)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${
                  idx === activeImage
                    ? "border-[var(--primary)]"
                    : "border-transparent"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">{product.kind}</Badge>
          {outOfStock && <Badge variant="danger">Sold out</Badge>}
          {product.prepTimeMinutes ? (
            <Badge variant="neutral">{product.prepTimeMinutes} min prep</Badge>
          ) : null}
          {product.durationMinutes ? (
            <Badge variant="neutral">{product.durationMinutes} min</Badge>
          ) : null}
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-[var(--fg)] md:text-3xl">
          {product.name}
        </h1>
        <div className="mt-2 flex items-center gap-3">
          <span className="text-2xl font-extrabold text-[var(--primary)]">
            {formatKes(price)}
          </span>
          {compareAt && compareAt > price && (
            <span className="text-sm text-[var(--fg-subtle)] line-through">
              {formatKes(compareAt)}
            </span>
          )}
        </div>

        {product.description && (
          <p className="mt-4 text-sm leading-relaxed text-[var(--fg-muted)]">
            {product.description}
          </p>
        )}

        {product.variants.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
              Choose option
            </p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    variantId === v.id
                      ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]"
                      : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)]"
                  }`}
                >
                  {v.name} · {formatKes(v.priceKes)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="h-10 w-10 text-lg font-bold text-[var(--fg)]"
            >
              −
            </button>
            <span className="w-10 text-center text-sm font-semibold text-[var(--fg)]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="h-10 w-10 text-lg font-bold text-[var(--fg)]"
            >
              +
            </button>
          </div>
          <Button
            className="flex-1"
            disabled={outOfStock}
            onClick={() => onAdd(variantId, quantity)}
          >
            {outOfStock ? "Sold out" : "Add to cart"}
          </Button>
        </div>

        {onBook && product.kind === "service" && (
          <Button
            variant="secondary"
            className="mt-3 w-full"
            disabled={outOfStock}
            onClick={() => onBook(variantId)}
          >
            Book appointment instead
          </Button>
        )}
      </div>
    </div>
  );
}