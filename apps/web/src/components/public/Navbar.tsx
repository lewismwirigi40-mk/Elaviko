"use client";

import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { useI18n } from "@/components/i18n/I18nProvider";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();

  const links = [
    { href: "/how-it-works", label: t("nav.howItWorks", "How it works") },
    { href: "/pricing", label: t("nav.pricing", "Pricing") },
    { href: "/faq", label: t("nav.faq", "FAQ") },
    { href: "/blog", label: t("nav.blog", "Blog") },
    { href: "/directory", label: t("nav.directory", "Stores") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-elevated)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-extrabold tracking-tight text-[var(--primary)]">
          Elaviko
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-[var(--fg-muted)] transition hover:text-[var(--fg)]"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--bg-subtle)] sm:inline-block"
          >
            {t("nav.login", "Log in")}
          </Link>
          <Link
            href="/register"
            className="hidden rounded-xl bg-[var(--primary)] px-4 py-1.5 text-xs font-semibold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] sm:inline-block"
          >
            {t("nav.register", "Start free")}
          </Link>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--fg)] md:hidden"
          >
            ☰
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)]"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/login" onClick={() => setOpen(false)} className="rounded-lg bg-[var(--bg-subtle)] px-3 py-2 text-sm font-semibold text-[var(--fg)]">
              Log in
            </Link>
            <Link href="/register" onClick={() => setOpen(false)} className="rounded-lg bg-[var(--primary)] px-3 py-2 text-sm font-semibold text-[var(--primary-fg)]">
              Start free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}