"use client";

import { useEffect, useState } from "react";
import { fetchBillingState } from "@/lib/auth";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

interface BillingState {
  tierSlug: string;
  graceEndsAt: string;
  daysLeft: number;
  locked: boolean;
  warning: boolean;
  storefrontPaused: boolean;
}

export function GraceCountdown() {
  const [state, setState] = useState<BillingState | null>(null);
  const [portalLocked, setPortalLocked] = useState(false);

  useEffect(() => {
    fetchBillingState()
      .then((res) => {
        setState(res.state);
        setPortalLocked(res.portalLocked);
      })
      .catch(() => {});
  }, []);

  if (!state) return null;
  if (state.tierSlug === "free" || state.tierSlug === "lifetime") return null;

  const variant = state.locked
    ? "danger"
    : state.warning
      ? "warning"
      : "primary";

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 text-sm">
      <div className="flex items-center gap-2">
        <Badge variant={variant}>
          {state.tierSlug.toUpperCase()} trial
        </Badge>
        <span className="text-[var(--fg-muted)]">
          {state.locked
            ? "Portal locked — data frozen and exportable."
            : `${state.daysLeft} day(s) left before you must choose a plan.`}
        </span>
      </div>
      {(portalLocked || state.warning || state.daysLeft <= 5) && (
        <Link
          href="/vendor/settings/tier"
          className="shrink-0 text-xs font-semibold text-[var(--primary)] hover:underline"
        >
          Choose plan
        </Link>
      )}
    </div>
  );
}