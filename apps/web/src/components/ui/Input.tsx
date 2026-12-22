"use client";

import { forwardRef, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ label, error, hint, className = "", id, ...rest }, ref) {
    const inputId = id ?? rest.name ?? undefined;
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-[var(--fg)]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`h-10 w-full rounded-xl border bg-[var(--bg-elevated)] px-3 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] transition focus:border-[var(--primary)] focus:outline-none ${
            error ? "border-[var(--danger)]" : "border-[var(--border)]"
          } ${className}`}
          {...rest}
        />
        {hint && !error && (
          <p className="mt-1 text-xs text-[var(--fg-muted)]">{hint}</p>
        )}
        {error && (
          <p className="mt-1 text-xs font-medium text-[var(--danger)]">{error}</p>
        )}
      </div>
    );
  },
);