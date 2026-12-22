import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact — Elaviko",
  description:
    "Reach the Elaviko team by WhatsApp or email for support, demos, and partnership inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-extrabold text-[var(--fg)]">Contact Elaviko</h1>
      <p className="mt-3 text-sm text-[var(--fg-muted)]">
        We are here to help you sell, manage, and grow. Reach us on WhatsApp for the fastest response, or email us anytime.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <a
          href="https://wa.me/254183087355?text=Hi%20Elaviko%20support"
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition hover:shadow-soft"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            WhatsApp support
          </p>
          <p className="mt-2 text-lg font-bold text-[var(--primary)]">+254 183 087 355</p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            Fastest response · Mon–Sat 8:00–18:00 EAT
          </p>
        </a>

        <a
          href="mailto:meridiansmartos@gmail.com"
          className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition hover:shadow-soft"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            Email
          </p>
          <p className="mt-2 text-lg font-bold text-[var(--primary)] break-all">
            meridiansmartos@gmail.com
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            Demos, billing, partnerships, privacy requests
          </p>
        </a>
      </div>

      <p className="mt-8 text-xs text-[var(--fg-muted)]">
        Already a vendor? Log in to your{" "}
        <Link href="/vendor" className="font-semibold text-[var(--primary)] hover:underline">
          vendor portal
        </Link>{" "}
        or use the WhatsApp support button inside your dashboard.
      </p>
    </section>
  );
}