"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { ProductForm, type ProductInitial } from "@/components/vendor/ProductForm";

interface CategoryRow {
  id: string;
  name: string;
}

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<ProductInitial | null>(null);
  const [categories, setCategories] = useState<CategoryRow[]>([]);

  useEffect(() => {
    void api
      .get<{ ok: boolean; product: ProductInitial }>(`/api/products/${params.id}`)
      .then((res) => setProduct(res.product));
    void api
      .get<{ ok: boolean; categories: CategoryRow[] }>("/api/categories")
      .then((res) => setCategories(res.categories));
  }, [params.id]);

  if (!product) {
    return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading product...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Edit product</h1>
      <ProductForm
        initial={product}
        categories={categories}
        onSaved={() => router.push("/vendor/products")}
        onCancel={() => router.push("/vendor/products")}
      />
    </div>
  );
}