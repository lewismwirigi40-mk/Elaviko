"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiClientError } from "@/lib/api";

export interface BranchRow {
  id: string;
  name: string;
  locationText: string | null;
  phone: string | null;
  isPrimary: boolean;
}

export function BranchList({
  branches,
  onRefresh,
}: {
  branches: BranchRow[];
  onRefresh: () => void;
}) {
  const [name, setName] = useState("");
  const [locationText, setLocationText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/branches", { name, locationText });
      setName("");
      setLocationText("");
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not add branch");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={addBranch}
        className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-3"
      >
        <Input label="Branch name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Location" value={locationText} onChange={(e) => setLocationText(e.target.value)} />
        <div className="flex items-end">
          <Button type="submit" className="w-full" loading={busy}>
            Add branch
          </Button>
        </div>
        {error && <p className="text-xs font-medium text-[var(--danger)] sm:col-span-3">{error}</p>}
      </form>

      <div className="space-y-2">
        {branches.map((b) => (
          <div
            key={b.id}
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
          >
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">{b.name}</p>
              <p className="text-xs text-[var(--fg-muted)]">{b.locationText ?? ""}</p>
            </div>
            {b.isPrimary && <Badge variant="gold">Primary</Badge>}
          </div>
        ))}
      </div>
    </div>
  );
}