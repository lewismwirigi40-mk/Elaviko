import { formatKes } from "@/lib/format";

export interface ManualPaymentInfoData {
  enabled: boolean;
  instructions: string;
  paybillOrTill?: string;
  accountName?: string;
  accountNumber?: string;
}

export function ManualPaymentInfo({
  orderNumber,
  amountKes,
  info,
  whatsappUrl,
}: {
  orderNumber: number;
  amountKes: number;
  info: ManualPaymentInfoData | null;
  whatsappUrl?: string;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 shadow-soft">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/20 text-xl font-extrabold text-[var(--accent)]">
        #
      </div>
      <h1 className="mt-4 text-2xl font-extrabold text-[var(--fg)]">
        Order #{orderNumber} received
      </h1>
      <p className="mt-2 text-sm text-[var(--fg-muted)]">
        Amount due: <strong>{formatKes(amountKes)}</strong>
      </p>

      <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-sm">
        <p className="font-semibold text-[var(--fg)]">Payment instructions</p>
        {info?.instructions ? (
          <p className="mt-2 whitespace-pre-line text-[var(--fg-muted)]">{info.instructions}</p>
        ) : (
          <p className="mt-2 text-[var(--fg-muted)]">
            Pay on pickup or delivery, or contact the business directly to complete payment.
          </p>
        )}
        {info?.paybillOrTill && (
          <p className="mt-2 text-xs text-[var(--fg-muted)]">
            Paybill / Till: <span className="font-mono font-semibold text-[var(--fg)]">{info.paybillOrTill}</span>
          </p>
        )}
        {info?.accountNumber && (
          <p className="text-xs text-[var(--fg-muted)]">
            Account number: <span className="font-mono font-semibold text-[var(--fg)]">{info.accountNumber}</span>
          </p>
        )}
        {info?.accountName && (
          <p className="text-xs text-[var(--fg-muted)]">
            Account name: <span className="font-semibold text-[var(--fg)]">{info.accountName}</span>
          </p>
        )}
      </div>

      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-[#25D366] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Send payment confirmation on WhatsApp
        </a>
      )}
    </div>
  );
}