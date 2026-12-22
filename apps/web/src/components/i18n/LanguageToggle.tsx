"use client";

import { useI18n } from "./I18nProvider";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useI18n();

  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "en" ? "sw" : "en")}
      aria-label="Toggle language"
      title={locale === "en" ? "Switch to Kiswahili" : "Switch to English"}
      className={`inline-flex h-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-semibold text-[var(--fg)] transition hover:bg-[var(--bg-subtle)] ${className}`}
    >
      {locale === "en" ? "EN" : "SW"}
    </button>
  );
}
