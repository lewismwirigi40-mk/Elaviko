"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export interface CategoryFormProps {
  initial?: { id?: string; name: string; sortOrder: number; isActive: boolean };
  onSaved: () => void;
  onCancel?: () => void;
}

export function CategoryForm({ initial, onSaved, onCancel }: CategoryFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = { name, sortOrder, isActive: initial?.isActive ?? true };
      if (initial?.id) {
        await api.patch(`/api/categories/${initial.id}`, payload);
      } else {
        await api.post("/api/categories", payload);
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
      <Input
        label="Category name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Shoes, Haircuts, Drinks"
      />
      <Input
        label="Sort order"
        type="number"
        value={sortOrder}
        onChange={(e) => setSortOrder(Number(e.target.value))}
      />
      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading}>
          {initial?.id ? "Save changes" : "Create category"}
        </Button>
      </div>
    </form>
  );
}