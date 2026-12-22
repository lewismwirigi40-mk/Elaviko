"use client";

import Link from "next/link";

const sections = [
  { href: "/vendor/settings/branding", title: "Branding", desc: "Logo, hero image, colors, tagline" },
  { href: "/vendor/settings/contact", title: "Contact", desc: "Phone, email, address, map link" },
  { href: "/vendor/settings/hours", title: "Hours", desc: "Opening and closing times per day" },
  { href: "/vendor/settings/socials", title: "Socials", desc: "Instagram, Facebook, TikTok, X" },
  { href: "/vendor/settings/whatsapp", title: "WhatsApp button", desc: "Your own customer-facing WhatsApp number" },
  { href: "/vendor/settings/manual-payments", title: "Manual payments", desc: "Paybill, till, account instructions" },
  { href: "/vendor/settings/daraja", title: "M-Pesa Daraja", desc: "Guided STK setup for your shortcode" },
  { href: "/vendor/settings/qr", title: "QR & link", desc: "Store link, print QR, table QRs" },
  { href: "/vendor/settings/link", title: "Store link", desc: "Copy and share storefront URL" },
  { href: "/vendor/settings/membership", title: "Membership", desc: "Enable owner discount and exports" },
  { href: "/vendor/settings/referrals", title: "Referrals", desc: "Your code, milestones, rewards" },
  { href: "/vendor/settings/tier", title: "Tier & billing", desc: "Choose plan, trial countdown, upgrade" },
  { href: "/vendor/settings/password", title: "Password & PIN", desc: "Change password, set device PIN" },
  { href: "/vendor/settings/account", title: "Account", desc: "Export or delete account data" },
];

export default function VendorSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Settings</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Store profile, payments, branding, membership, referrals, and security.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 transition hover:shadow-soft"
          >
            <p className="text-sm font-bold text-[var(--fg)]">{s.title}</p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">{s.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}