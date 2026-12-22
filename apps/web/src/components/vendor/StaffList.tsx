"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiClientError } from "@/lib/api";

export interface StaffRow {
  id: string;
  email: string;
  name: string;
  role: string;
  branchId: string | null;
  isActive?: boolean;
}

export function StaffList({
  staff,
  onRefresh,
}: {
  staff: StaffRow[];
  onRefresh: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("cashier");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/staff", { name, email, password, role });
      setName("");
      setEmail("");
      setPassword("");
      setRole("cashier");
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not add staff");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={addStaff}
        className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Input label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Select
          label="Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          options={[
            { value: "manager", label: "Manager" },
            { value: "cashier", label: "Cashier" },
          ]}
        />
        <div className="flex items-end">
          <Button type="submit" className="w-full" loading={busy}>
            Add staff
          </Button>
        </div>
        {error && <p className="text-xs font-medium text-[var(--danger)] sm:col-span-full">{error}</p>}
      </form>

      <div className="space-y-2">
        {staff.map((u) => (
          <div
            key={u.id}
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
          >
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">{u.name}</p>
              <p className="text-xs text-[var(--fg-muted)]">{u.email}</p>
            </div>
            <Badge variant={u.role === "owner" ? "gold" : "primary"}>{u.role}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}