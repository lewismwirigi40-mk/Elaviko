"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiClientError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

export interface MemberRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  discountPercentOverride: number | null;
  loyaltyPunches: number;
  isActive: boolean;
  createdAt: string;
}

export function MemberList({
  members,
  onRefresh,
}: {
  members: MemberRow[];
  onRefresh: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/members", { name, phone });
      setName("");
      setPhone("");
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not add member");
    } finally {
      setBusy(false);
    }
  };

  const punch = async (id: string) => {
    try {
      await api.post("/api/members/loyalty", {
        memberId: id,
        delta: 1,
        reason: "Loyalty punch",
      });
      onRefresh();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={addMember}
        className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-3"
      >
        <Input
          label="Member name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Jane Wanjiku"
        />
        <Input
          label="Phone"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0712345678"
        />
        <div className="flex items-end">
          <Button type="submit" className="w-full" loading={busy}>
            Add member
          </Button>
        </div>
        {error && <p className="text-xs font-medium text-[var(--danger)] sm:col-span-3">{error}</p>}
      </form>

      <div className="space-y-2">
        {members.map((m) => (
          <div
            key={m.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">{m.name}</p>
              <p className="text-xs text-[var(--fg-muted)]">
                {m.phone} · Joined {formatDateTime(m.createdAt)}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant="primary">Punches: {m.loyaltyPunches}</Badge>
                {m.discountPercentOverride !== null && (
                  <Badge variant="gold">{m.discountPercentOverride}% discount</Badge>
                )}
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => void punch(m.id)}>
              +1 loyalty punch
            </Button>
          </div>
        ))}
        {members.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
            No members yet.
          </p>
        )}
      </div>
    </div>
  );
}