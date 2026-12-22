import type { ReactNode } from "react";

export function PhoneFrame({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mx-auto w-full max-w-[360px] rounded-[2.5rem] border-[10px] border-[var(--fg)] bg-[var(--bg-elevated)] p-1 shadow-soft">
          <div className="flex justify-center py-2">
            <div className="h-1.5 w-16 rounded-full bg-[var(--border)]" />
          </div>
          <div className="rounded-[2rem] px-6 pb-7 pt-3">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary)] text-lg font-extrabold text-[var(--primary-fg)]">
                E
              </div>
              <h1 className="text-xl font-bold text-[var(--fg)]">{title}</h1>
              {subtitle && (
                <p className="mt-1 text-sm text-[var(--fg-muted)]">{subtitle}</p>
              )}
            </div>
            {children}
          </div>
        </div>
        {footer && <div className="mt-5 text-center text-xs text-[var(--fg-muted)]">{footer}</div>}
      </div>
    </div>
  );
}