"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "./ImageUploader";
import { api, ApiClientError } from "@/lib/api";

export interface CategoryOption {
  id: string;
  name: string;
}

export interface ProductInitial {
  id?: string;
  name: string;
  categoryId?: string | null;
  kind: "product" | "service" | "bundle" | "gift_card";
  description?: string | null;
  priceKes: number;
  compareAtPriceKes?: number | null;
  costKes?: number | null;
  stockQty: number;
  lowStockThreshold: number;
  durationMinutes?: number | null;
  prepTimeMinutes?: number | null;
  soldOut: boolean;
  isActive: boolean;
  isFeatured: boolean;
  images?: Array<{ url: string }>;
}

export function ProductForm({
  initial,
  categories,
  onSaved,
  onCancel,
}: {
  initial?: ProductInitial;
  categories: CategoryOption[];
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    categoryId: initial?.categoryId ?? "",
    kind: initial?.kind ?? "product",
    description: initial?.description ?? "",
    priceKes: initial?.priceKes ?? 0,
    compareAtPriceKes: initial?.compareAtPriceKes ?? 0,
    costKes: initial?.costKes ?? 0,
    stockQty: initial?.stockQty ?? 0,
    lowStockThreshold: initial?.lowStockThreshold ?? 5,
    durationMinutes: initial?.durationMinutes ?? 0,
    prepTimeMinutes: initial?.prepTimeMinutes ?? 0,
    soldOut: initial?.soldOut ?? false,
    isActive: initial?.isActive ?? true,
    isFeatured: initial?.isFeatured ?? false,
  });
  const [images, setImages] = useState<string[]>(
    initial?.images?.map((i) => i.url) ?? [],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        categoryId: form.categoryId || null,
        kind: form.kind,
        description: form.description || undefined,
        priceKes: Number(form.priceKes),
        compareAtPriceKes: form.compareAtPriceKes ? Number(form.compareAtPriceKes) : null,
        costKes: form.costKes ? Number(form.costKes) : null,
        stockQty: Number(form.stockQty),
        lowStockThreshold: Number(form.lowStockThreshold),
        durationMinutes: form.kind === "service" ? Number(form.durationMinutes) || null : null,
        prepTimeMinutes: Number(form.prepTimeMinutes) || null,
        soldOut: form.soldOut,
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        imageUrls: images,
        variants: [],
        comboItemIds: [],
      };

      if (initial?.id) {
        await api.patch(`/api/products/${initial.id}`, payload);
      } else {
        await api.post("/api/products", payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Name"
          required
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Running Shoe"
        />
        <Select
          label="Kind"
          value={form.kind}
          onChange={(e) => set("kind", e.target.value as typeof form.kind)}
          options={[
            { value: "product", label: "Product" },
            { value: "service", label: "Service" },
            { value: "bundle", label: "Bundle / Combo" },
            { value: "gift_card", label: "Gift card" },
          ]}
        />
        <Select
          label="Category"
          value={form.categoryId}
          onChange={(e) => set("categoryId", e.target.value)}
          placeholder="Uncategorized"
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
        />
        <Input
          label="Price (KES)"
          type="number"
          required
          min={0}
          value={form.priceKes}
          onChange={(e) => set("priceKes", Number(e.target.value))}
        />
        <Input
          label="Cost price (KES, optional)"
          type="number"
          min={0}
          value={form.costKes}
          onChange={(e) => set("costKes", Number(e.target.value))}
        />
        <Input
          label="Stock quantity"
          type="number"
          min={0}
          value={form.stockQty}
          onChange={(e) => set("stockQty", Number(e.target.value))}
        />
        {form.kind === "service" && (
          <Input
            label="Service duration (minutes)"
            type="number"
            min={0}
            value={form.durationMinutes}
            onChange={(e) => set("durationMinutes", Number(e.target.value))}
          />
        )}
        <Input
          label="Prep time (minutes, optional)"
          type="number"
          min={0}
          value={form.prepTimeMinutes}
          onChange={(e) => set("prepTimeMinutes", Number(e.target.value))}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Description</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
          placeholder="Describe your product or service..."
        />
      </div>

      <ImageUploader value={images} onChange={setImages} maxImages={10} />

      <div className="flex flex-wrap items-center gap-5">
        <Switch checked={form.isActive} onChange={(v) => set("isActive", v)} label="Active on storefront" />
        <Switch checked={form.isFeatured} onChange={(v) => set("isFeatured", v)} label="Featured" />
        <Switch checked={form.soldOut} onChange={(v) => set("soldOut", v)} label="Sold out" />
      </div>

      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading}>
          {initial?.id ? "Save product" : "Create product"}
        </Button>
      </div>
    </form>
  );
}