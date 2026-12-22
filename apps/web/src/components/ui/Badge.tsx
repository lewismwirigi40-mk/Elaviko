import type { HTMLAttributes } from "react";

export type BadgeVariant =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "primary"
  | "gold";

const badgeClasses: Record<BadgeVariant, string> = {
  neutral:
    "bg-[var(--bg-subtle)] text-[var(--fg-muted)] border border-[var(--border)]",
  success:
    "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
  warning:
    "bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
  danger:
    "bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
  primary:
    "bg-[var(--primary)] text-[var(--primary-fg)]",
  gold:
    "bg-[var(--accent)] text-[var(--accent-fg)]",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "neutral",
  className = "",
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClasses[variant]} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}