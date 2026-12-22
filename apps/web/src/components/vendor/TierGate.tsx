"use client";

import type { ReactNode } from "react";
import Link from "next/link";

export interface TierGateProps {
  allowed: boolean;
  minPlan: "Basic" | "Premium";
  featureName: string;
  children: ReactNode;
}

export function TierGate({ allowed, minPlan, featureName, children }: TierGateProps) {
  if (allowed) return <>{children}</>;

  return (
    <div className="relative">
      <div className="pointer-events-none select-none opacity-40 blur-[1px]">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="max-w-xs rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-center shadow-soft">
          <p className="text-sm font-semibold text-[var(--fg)]">{featureName} is locked</p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            Upgrade to {minPlan} to unlock this feature on your store.
          </p>
          <Link
            href="/vendor/settings/tier"
            className="mt-3 inline-flex items-center rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--primary-fg)]"
          >
            View plans
          </Link>
        </div>
      </div>
    </div>
  );
}