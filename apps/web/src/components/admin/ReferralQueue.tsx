"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export interface ReferralFlagRow {
  id: string;
  storeId: string;
  referredStoreId: string | null;
  signals: Record<string, boolean>;
  status: string;
  reviewReason: string | null;
  createdAt: string;
}

export function ReferralQueue({
  flags,
  onRefresh,
}: {
  flags: ReferralFlagRow[];
  onRefresh: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const review = async (flagId: string, decision: "approve" | "reject" | "dismiss") => {
    const reason = window.prompt("Reason for decision:");
    if (!reason) return;
    setBusy(flagId);
    try {
      await api.post("/api/admin/referrals/flags/review", { flagId, decision, reason });
      onRefresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3">
      {flags.map((f) => (
        <div
          key={f.id}
          className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-sm font-semibold text-[var(--fg)]">
                Flag {f.id.slice(0, 8)}
              </span>
              <Badge variant={f.status === "pending" ? "warning" : "neutral"} className="ml-2">
                {f.status}
              </Badge>
            </div>
            {f.status === "pending" && (
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" loading={busy === f.id} onClick={() => void review(f.id, "approve")}>
                  Approve
                </Button>
                <Button size="sm" variant="danger" loading={busy === f.id} onClick={() => void review(f.id, "reject")}>
                  Reject
                </Button>
                <Button size="sm" variant="ghost" loading={busy === f.id} onClick={() => void review(f.id, "dismiss")}>
                  Dismiss
                </Button>
              </div>
            )}
          </div>
          <p className="mt-2 text-xs text-[var(--fg-muted)]">
            Signals: {Object.entries(f.signals).filter(([, v]) => v).map(([k]) => k).join(", ") || "none"}
          </p>
          {f.reviewReason && (
            <p className="mt-1 text-xs text-[var(--fg-subtle)]">Reason: {f.reviewReason}</p>
          )}
        </div>
      ))}
      {flags.length === 0 && (
        <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
          No referral flags.
        </p>
      )}
    </div>
  );
}