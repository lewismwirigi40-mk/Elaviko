"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { ProductDetail, type ProductDetailData } from "@/components/storefront/ProductDetail";
import { CopyLinkButton } from "@/components/storefront/CopyLinkButton";
import type { CartItem } from "@/components/storefront/CartDrawer";

interface StorefrontMini {
  store: { id: string; name: string; slug: string };
  product: ProductDetailData;
}

export default function ProductPage() {
  const params = useParams<{ slug: string; productSlug: string }>();
  const { slug, productSlug } = params;

  const [data, setData] = useState<StorefrontMini | null>(null);
  const [addedMessage, setAddedMessage] = useState<string | null>(null);

  useEffect(() => {
    void api
      .get<{ ok: boolean } & StorefrontMini>(
        `/api/storefront/${slug}/products/${productSlug}`,
      )
      .then((res) => setData({ store: res.store, product: res.product }));
  }, [slug, productSlug]);

  if (!data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--fg-muted)]">
        Loading product...
      </div>
    );
  }

  const { store, product } = data;
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/s/${slug}/p/${product.slug}`
      : `/s/${slug}/p/${product.slug}`;

  const addToCart = (variantId: string | null, quantity: number) => {
    const variant = product.variants.find((v) => v.id === variantId) ?? null;
    const item: CartItem = {
      productId: product.id,
      variantId,
      name: product.name,
      variantName: variant?.name ?? null,
      unitPriceKes: variant?.priceKes ?? product.priceKes,
      quantity,
    };
    sessionStorage.setItem("elaviko_cart", JSON.stringify([item]));
    setAddedMessage("Added to cart. Proceed to checkout to complete your order.");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/s/${slug}`}
          className="text-xs font-semibold text-[var(--fg-muted)] hover:text-[var(--primary)]"
        >
          ← Back to {store.name}
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--fg-muted)]">Share:</span>
          <CopyLinkButton url={shareUrl} />
        </div>
      </div>

      <ProductDetail
        product={product}
        onAdd={addToCart}
        onBook={(variantId) => {
          const qs = variantId ? `?variantId=${variantId}` : "";
          window.location.href = `/s/${slug}/book${qs}`;
        }}
      />

      {addedMessage && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100">
          <span>{addedMessage}</span>
          <Link
            href={`/s/${slug}/checkout`}
            className="rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-fg)]"
          >
            Go to checkout →
          </Link>
        </div>
      )}
    </div>
  );
}