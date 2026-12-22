import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Privacy Policy — Elaviko",
  description:
    "How Elaviko collects, stores, protects, and respects your personal and business data under the Kenya Data Protection Act.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold text-[var(--fg)]">Privacy Policy</h1>
      <p className="mt-2 text-xs text-[var(--fg-subtle)]">
        Last updated: {new Date().getFullYear()}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)]">
        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">What we collect</h2>
          <p className="mt-2">
            Account details (name, email, phone, business name, location, M-Pesa billing number), store content you create (products, images, orders, members, debts, sheets), and technical logs (IP, device ID, session metadata) needed for security.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">How we use it</h2>
          <p className="mt-2">
            To operate your store, process subscriptions, send password resets and service notifications, prevent fraud and referral abuse, provide support, and improve reliability. We never sell your data.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">Tenant isolation</h2>
          <p className="mt-2">
            Each store’s records are separated by Postgres Row-Level Security. Storefront customer details (name and phone for membership/orders) belong to that vendor only.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">Emails</h2>
          <p className="mt-2">
            Transactional emails (password reset, trial warnings, manual updates) are sent via Gmail SMTP. During development, emails are redirected to a test inbox.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">Your rights under the KDPA</h2>
          <p className="mt-2">
            You may request access, correction, export, or deletion of your business account data via Settings → Account or by emailing meridiansmartos@gmail.com. See our dedicated KDPA notice for details.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">Retention &amp; security</h2>
          <p className="mt-2">
            Billing-lapsed store data is frozen, never deleted automatically, and remains exportable. Passwords and PINs are hashed with Argon2id. Sessions use httpOnly cookies. Admin access requires TOTP.
          </p>
        </section>
      </div>
    </article>
  );
}