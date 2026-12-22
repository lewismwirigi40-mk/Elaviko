"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ToastProvider } from "@/components/ui/Toast";
import { api } from "@/lib/api";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const isAuthRoute = pathname === "/admin/login" || pathname === "/admin/totp";

  useEffect(() => {
    if (isAuthRoute) {
      setChecking(false);
      return;
    }
    api
      .get<{ ok: boolean; admin: { email: string } }>("/api/admin/auth/me")
      .then(() => setChecking(false))
      .catch(() => {
        router.replace("/admin/login");
      });
  }, [isAuthRoute, router, pathname]);

  if (isAuthRoute) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        {children}
      </div>
    );
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--fg-muted)]">
        Verifying admin session...
      </div>
    );
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        <AdminSidebar />
        <div className="flex flex-1 flex-col">
          <header className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4">
            <span className="text-sm font-bold text-[var(--fg)]">Elaviko Admin</span>
            <ThemeToggle />
          </header>
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}