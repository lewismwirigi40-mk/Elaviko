"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface SheetRow {
  id: string;
  name: string;
  description: string | null;
  _count?: { rows: number };
}

export default function VendorSheetsPage() {
  const [sheets, setSheets] = useState<SheetRow[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => {
    void api
      .get<{ ok: boolean; sheets: SheetRow[] }>("/api/sheets")
      .then((res) => setSheets(res.sheets));
  };

  useEffect(() => {
    load();
  }, []);

  const createSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/api/sheets", {
        name,
        columns: [
          { key: "item", label: "Item", type: "text", required: true },
          { key: "amount", label: "Amount (KES)", type: "currency", required: true },
        ],
      });
      setName("");
      load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Bookkeeping Sheets</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Custom sheets with typed columns. Export CSV / JSON anytime.
        </p>
      </div>

      <form
        onSubmit={createSheet}
        className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-3"
      >
        <div className="sm:col-span-2">
          <Input
            label="New sheet name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Daily Sales Log"
          />
        </div>
        <div className="flex items-end">
          <Button type="submit" className="w-full" loading={busy}>
            Create sheet
          </Button>
        </div>
      </form>

      <div className="space-y-2">
        {sheets.map((s) => (
          <Link
            key={s.id}
            href={`/vendor/sheets/${s.id}`}
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 transition hover:shadow-soft"
          >
            <div>
              <p className="text-sm font-bold text-[var(--fg)]">{s.name}</p>
              <p className="text-xs text-[var(--fg-muted)]">
                {s.description ?? "Custom bookkeeping sheet"} · {s._count?.rows ?? 0} row(s)
              </p>
            </div>
            <span className="text-xs font-semibold text-[var(--primary)]">Open →</span>
          </Link>
        ))}
        {sheets.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
            No sheets yet. Create your first sheet above.
          </p>
        )}
      </div>
    </div>
  );
}