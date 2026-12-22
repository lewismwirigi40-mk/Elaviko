"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api, ApiClientError } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatDateTime } from "@/lib/format";

interface VendorDetail {
  id: string;
  slug: string;
  name: string;
  businessType: string;
  tierSlug: string;
  lockedAt: string | null;
  graceEndsAt: string;
  createdAt: string;
  users: Array<{ id: string; email: string; name: string; role: string }>;
  branches: Array<{ id: string; name: string; isPrimary: boolean }>;
  _count: { products: number; orders: number; members: number };
}

export default function AdminVendorDetailPage() {
  const params = useParams<{ id: string }>();
  const [vendor, setVendor] = useState<VendorDetail | null>(null);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; vendor: VendorDetail }>(`/api/admin/vendors/${params.id}`)
      .then((res) => setVendor(res.vendor));
  };

  useEffect(() => {
    load();
  }, [params.id]);

  const runAction = async (
    action: "lock" | "unlock" | "override_tier" | "restore" | "pause_storefront",
    tierSlug?: "free" | "basic" | "premium" | "lifetime",
  ) => {
    setMessage(null);
    if (reason.trim().length < 2) {
      setMessage("Enter a reason first (audited).");
      return;
    }
    try {
      await api.post("/api/admin/vendors/action", {
        storeId: params.id,
        action,
        tierSlug,
        reason: reason.trim(),
      });
      setMessage(`Action ${action} applied.`);
      load();
    } catch (err) {
      setMessage(err instanceof ApiClientError ? err.message : "Action failed");
    }
  };

  if (!vendor) return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading vendor...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--fg)]">{vendor.name}</h1>
          <p className="text-xs text-[var(--fg-muted)]">
            /s/{vendor.slug} · {vendor.businessType} · joined {formatDateTime(vendor.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary">{vendor.tierSlug}</Badge>
          {vendor.lockedAt ? <Badge variant="danger">Locked</Badge> : <Badge variant="success">Active</Badge>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs text-[var(--fg-muted)]">Products</p>
          <p className="text-2xl font-bold text-[var(--fg)]">{vendor._count.products}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--fg-muted)]">Orders</p>
          <p className="text-2xl font-bold text-[var(--fg)]">{vendor._count.orders}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--fg-muted)]">Members</p>
          <p className="text-2xl font-bold text-[var(--fg)]">{vendor._count.members}</p>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-bold text-[var(--fg)]">Audited admin actions</h2>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">
          Every action requires a reason and is written to AuditLog with before/after.
        </p>
        <div className="mt-3 max-w-md">
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (required)"
            className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="danger" onClick={() => void runAction("lock")}>Lock portal</Button>
          <Button size="sm" variant="secondary" onClick={() => void runAction("unlock")}>Unlock portal</Button>
          <Button size="sm" variant="secondary" onClick={() => void runAction("pause_storefront")}>Pause storefront</Button>
          <Button size="sm" variant="secondary" onClick={() => void runAction("restore")}>Restore</Button>
          <Button size="sm" variant="primary" onClick={() => void runAction("override_tier", "premium")}>Override → Premium</Button>
          <Button size="sm" variant="primary" onClick={() => void runAction("override_tier", "free")}>Override → Free</Button>
        </div>
        {message && <p className="mt-3 text-xs font-medium text-[var(--primary)]">{message}</p>}
      </Card>

      <Card>
        <h2 className="text-base font-bold text-[var(--fg)]">Users</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {vendor.users.map((u) => (
            <li key={u.id} className="flex justify-between">
              <span>{u.name} ({u.email})</span>
              <Badge variant={u.role === "owner" ? "gold" : "neutral"}>{u.role}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}