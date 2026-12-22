"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems: Array<{ href: string; label: string }> = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/tiers", label: "Tiers & Pricing" },
  { href: "/admin/addons", label: "Add-ons" },
  { href: "/admin/flags", label: "Feature Flags" },
  { href: "/admin/billing", label: "Billing" },
  { href: "/admin/referrals", label: "Referral Queue" },
  { href: "/admin/survey", label: "Survey Builder" },
  { href: "/admin/ai", label: "AI Q&A / Queue" },
  { href: "/admin/manuals", label: "Manuals" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/ads", label: "Ads" },
  { href: "/admin/digital-products", label: "Digital Products" },
  { href: "/admin/broadcasts", label: "Broadcasts" },
  { href: "/admin/audit", label: "Audit Log" },
  { href: "/admin/security", label: "Security & TOTP" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] lg:flex">
      <div className="flex h-14 items-center border-b border-[var(--border)] px-4">
        <Link href="/admin" className="text-base font-extrabold text-[var(--primary)]">
          Elaviko Admin
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {navItems.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                  : "text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}