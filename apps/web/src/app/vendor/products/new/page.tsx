"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { ProductForm } from "@/components/vendor/ProductForm";

interface CategoryRow {
  id: string;
  name: string;
}

export default function NewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryRow[]>([]);

  useEffect(() => {
    void api
      .get<{ ok: boolean; categories: CategoryRow[] }>("/api/categories")
      .then((res) => setCategories(res.categories));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">New product or service</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Upload images from your phone or computer, set price, stock, and options.
        </p>
      </div>

      <ProductForm
        categories={categories}
        onSaved={() => router.push("/vendor/products")}
        onCancel={() => router.push("/vendor/products")}
      />
    </div>
  );
}