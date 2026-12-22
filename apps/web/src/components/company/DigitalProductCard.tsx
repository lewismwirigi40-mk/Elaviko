"use client";

import { formatKes } from "@/lib/format";
import { Button } from "@/components/ui/Button";

export interface CompanyDigitalProduct {
  id: string;
  slug: string;
  title: string;
  description: string;
  priceKes: number;
  fileName: string;
  maxDownloads: number;
}

export function DigitalProductCard({
  product,
  onBuy,
}: {
  product: CompanyDigitalProduct;
  onBuy: (product: CompanyDigitalProduct) => void;
}) {
  return (
    <article className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-soft">
      <div>
        <span className="inline-block rounded-full bg-[var(--accent)]/15 px-3 py-1 text-[11px] font-bold text-[var(--accent)]">
          Digital download
        </span>
        <h3 className="mt-3 text-lg font-bold text-[var(--fg)]">{product.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
          {product.description}
        </p>
        <p className="mt-3 text-xs text-[var(--fg-subtle)]">
          Released by signed, expiring link after payment · up to {product.maxDownloads} downloads
        </p>
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
        <span className="text-xl font-extrabold text-[var(--primary)]">
          {formatKes(product.priceKes)}
        </span>
        <Button size="sm" onClick={() => onBuy(product)}>
          Buy &amp; download
        </Button>
      </div>
    </article>
  );
}