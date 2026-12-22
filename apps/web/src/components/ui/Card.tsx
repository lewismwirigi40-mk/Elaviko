import type { HTMLAttributes } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  hover?: boolean;
}

export function Card({
  padded = true,
  hover = false,
  className = "",
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] ${
        padded ? "p-5" : ""
      } ${hover ? "transition hover:shadow-soft" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}