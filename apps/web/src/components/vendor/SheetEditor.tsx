"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api, ApiClientError } from "@/lib/api";

export interface SheetColumn {
  key: string;
  label: string;
  type: "text" | "number" | "currency" | "date" | "boolean" | "select";
  required?: boolean;
  options?: string[];
}

export interface SheetRowData {
  id: string;
  values: Record<string, unknown>;
}

export interface SheetData {
  id: string;
  name: string;
  description: string | null;
  columns: SheetColumn[];
  rows: SheetRowData[];
}

export function SheetEditor({
  sheet,
  onRefresh,
}: {
  sheet: SheetData;
  onRefresh: () => void;
}) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addRow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const values: Record<string, unknown> = {};
      for (const col of sheet.columns) {
        const raw = draft[col.key] ?? "";
        if (col.type === "number" || col.type === "currency") {
          values[col.key] = raw === "" ? 0 : Number(raw);
        } else if (col.type === "boolean") {
          values[col.key] = raw === "true";
        } else {
          values[col.key] = raw;
        }
      }
      await api.post(`/api/sheets/${sheet.id}/rows`, { values });
      setDraft({});
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save row");
    } finally {
      setBusy(false);
    }
  };

  const deleteRow = async (rowId: string) => {
    await api.delete(`/api/sheets/${sheet.id}/rows/${rowId}`);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={addRow}
        className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {sheet.columns.map((col) => (
          <Input
            key={col.key}
            label={col.label}
            required={col.required}
            type={col.type === "number" || col.type === "currency" ? "number" : col.type === "date" ? "date" : "text"}
            value={draft[col.key] ?? ""}
            onChange={(e) => setDraft((prev) => ({ ...prev, [col.key]: e.target.value }))}
          />
        ))}
        <div className="flex items-end">
          <Button type="submit" className="w-full" loading={busy}>
            Add row
          </Button>
        </div>
        {error && <p className="text-xs font-medium text-[var(--danger)] sm:col-span-full">{error}</p>}
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] bg-[var(--bg-subtle)] text-xs uppercase text-[var(--fg-muted)]">
            <tr>
              {sheet.columns.map((c) => (
                <th key={c.key} className="px-4 py-3 font-semibold">{c.label}</th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {sheet.rows.map((row) => (
              <tr key={row.id}>
                {sheet.columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 text-[var(--fg)]">
                    {String(row.values[c.key] ?? "")}
                  </td>
                ))}
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant="secondary" onClick={() => void deleteRow(row.id)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {sheet.rows.length === 0 && (
              <tr>
                <td colSpan={sheet.columns.length + 1} className="px-4 py-8 text-center text-xs text-[var(--fg-muted)]">
                  No rows yet. Add your first row above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}