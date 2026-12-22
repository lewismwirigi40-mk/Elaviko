"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { CategoryForm } from "@/components/vendor/CategoryForm";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  _count?: { products: number };
}

export default function VendorCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [open, setOpen] = useState(false);

  const load = () => {
    void api
      .get<{ ok: boolean; categories: CategoryRow[] }>("/api/categories")
      .then((res) => setCategories(res.categories));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    await api.delete(`/api/categories/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--fg)]">Categories</h1>
          <p className="text-sm text-[var(--fg-muted)]">
            Organize products and services into your own categories.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          + New category
        </Button>
      </div>

      <div className="space-y-2">
        {categories.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
          >
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">{c.name}</p>
              <p className="text-xs text-[var(--fg-muted)]">
                /{c.slug} · {c._count?.products ?? 0} item(s)
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setEditing(c);
                  setOpen(true);
                }}
              >
                Edit
              </Button>
              <Button size="sm" variant="danger" onClick={() => void remove(c.id)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
        {categories.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
            No categories yet. Create your first category.
          </p>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit category" : "New category"}
      >
        <CategoryForm
          initial={
            editing
              ? {
                  id: editing.id,
                  name: editing.name,
                  sortOrder: editing.sortOrder,
                  isActive: editing.isActive,
                }
              : undefined
          }
          onSaved={() => {
            setOpen(false);
            load();
          }}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </div>
  );
}