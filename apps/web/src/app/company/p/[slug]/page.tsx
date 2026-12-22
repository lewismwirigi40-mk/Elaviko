"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { formatKes } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface DigitalProduct {
  id: string;
  slug: string;
  title: string;
  description: string;
  priceKes: number;
  fileName: string;
  maxDownloads: number;
}

export default function CompanyProductPage() {
  const params = useParams<{ slug: string }>();
  const [product, setProduct] = useState<DigitalProduct | null>(null);

  useEffect(() => {
    void api
      .get<{ ok: boolean; products: DigitalProduct[] }>("/api/company-store/products")
      .then((res) => {
        setProduct(res.products.find((p) => p.slug === params.slug) ?? null);
      });
  }, [params.slug]);

  if (!product) {
    return <p className="p-10 text-center text-sm text-[var(--fg-muted)]">Loading product...</p>;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 space-y-5">
      <h1 className="text-3xl font-extrabold text-[var(--fg)]">{product.title}</h1>
      <p className="text-lg font-bold text-[var(--primary)]">{formatKes(product.priceKes)}</p>
      <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{product.description}</p>
      <p className="text-xs text-[var(--fg-subtle)]">
        Signed expiring link after payment · up to {product.maxDownloads} downloads.
      </p>
      <Button onClick={() => (window.location.href = "/company")}>Buy on company store</Button>
    </div>
  );
}