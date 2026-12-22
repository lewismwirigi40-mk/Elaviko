"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiClientError } from "@/lib/api";
import { formatKes, formatDateTime } from "@/lib/format";

export interface DebtRow {
  id: string;
  customerName: string;
  customerPhone: string;
  amountKes: number;
  paidKes: number;
  status: "open" | "partial" | "cleared";
  dueDate: string | null;
  note: string | null;
  createdAt: string;
}

export function DebtList({
  debts,
  onRefresh,
}: {
  debts: DebtRow[];
  onRefresh: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/debts", { customerName: name, customerPhone: phone, amountKes: amount });
      setName("");
      setPhone("");
      setAmount(0);
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not add debt");
    } finally {
      setBusy(false);
    }
  };

  const clearAmount = async (debt: DebtRow, value: number) => {
    try {
      await api.post(`/api/debts/${debt.id}/clear`, { amountKes: value, method: "cash" });
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not clear debt");
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={addDebt}
        className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-4"
      >
        <Input label="Customer name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Input
          label="Amount (KES)"
          type="number"
          min={1}
          required
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
        <div className="flex items-end">
          <Button type="submit" className="w-full" loading={busy}>
            Record debt
          </Button>
        </div>
        {error && <p className="text-xs font-medium text-[var(--danger)] sm:col-span-4">{error}</p>}
      </form>

      <div className="space-y-2">
        {debts.map((d) => {
          const remaining = d.amountKes - d.paidKes;
          return (
            <div
              key={d.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--fg)]">{d.customerName}</span>
                  <Badge
                    variant={d.status === "cleared" ? "success" : d.status === "partial" ? "warning" : "danger"}
                  >
                    {d.status}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--fg-muted)]">
                  {d.customerPhone} · {formatDateTime(d.createdAt)}
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
                  {formatKes(d.paidKes)} paid of {formatKes(d.amountKes)} · remaining {formatKes(remaining)}
                </p>
              </div>
              {d.status !== "cleared" && (
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => void clearAmount(d, remaining)}>
                    Clear remaining
                  </Button>
                </div>
              )}
            </div>
          );
        })}
        {debts.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
            No open debts.
          </p>
        )}
      </div>
    </div>
  );
}