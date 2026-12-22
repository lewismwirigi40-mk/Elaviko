"use client";

import { Button } from "@/components/ui/Button";
import { formatKes } from "@/lib/format";

export function StkPrompt({
  orderId,
  orderNumber,
  amountKes,
  customerMessage,
  onTrack,
}: {
  orderId: string;
  orderNumber: number;
  amountKes: number;
  customerMessage?: string;
  onTrack: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 text-center shadow-soft">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary)]/10 text-2xl font-extrabold text-[var(--primary)]">
        ✓
      </div>
      <h1 className="mt-5 text-2xl font-extrabold text-[var(--fg)]">
        Order #{orderNumber} placed
      </h1>
      <p className="mt-2 text-sm text-[var(--fg-muted)]">
        We sent an M-Pesa prompt for <strong>{formatKes(amountKes)}</strong> to your phone. Enter your M-Pesa PIN to complete payment.
      </p>
      {customerMessage && (
        <p className="mt-2 text-xs text-[var(--fg-subtle)]">{customerMessage}</p>
      )}
      <div className="mt-6 flex flex-col gap-2">
        <Button onClick={onTrack}>Track order</Button>
      </div>
      <p className="mt-3 text-xs text-[var(--fg-muted)]">
        Order reference: <span className="font-mono">{orderId.slice(0, 8)}</span>
      </p>
    </div>
  );
}