"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchMe, logoutVendor, type VendorMe } from "@/lib/auth";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Button } from "@/components/ui/Button";
import { buildWhatsappUrl } from "@/lib/format";

export function Topbar({ storeSlug }: { storeSlug?: string }) {
  const router = useRouter();
  const [me, setMe] = useState<VendorMe | null>(null);

  useEffect(() => {
    void fetchMe().then(setMe);
  }, []);

  const onLogout = async () => {
    await logoutVendor();
    router.push("/login");
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4">
      <div className="flex items-center gap-3">
        <Link href="/vendor" className="text-base font-bold text-[var(--primary)] lg:hidden">
          Elaviko
        </Link>
        {storeSlug && (
          <Link
            href={`/s/${storeSlug}`}
            target="_blank"
            className="hidden text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--primary)] sm:inline"
          >
            View storefront →
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2">
        <a
          href={buildWhatsappUrl("+254183087355", "Hi Elaviko support")}
          target="_blank"
          rel="noreferrer"
          className="hidden rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] hover:bg-[var(--bg-subtle)] sm:inline-block"
        >
          Support
        </a>
        <NotificationBell />
        <LanguageToggle />
        <ThemeToggle />
        {me && (
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-xs font-medium text-[var(--fg-muted)]">{me.name}</span>
            <Button size="sm" variant="secondary" onClick={onLogout}>
              Log out
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}