import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Kenya Data Protection Act Notice — Elaviko",
  description:
    "Elaviko's notice under the Kenya Data Protection Act, 2019: lawful basis, data subject rights, and contact details.",
  path: "/kdpa",
});

export default function KdpaPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold text-[var(--fg)]">
        Kenya Data Protection Act Notice
      </h1>
      <p className="mt-2 text-sm text-[var(--fg-muted)]">
        Notice under the Data Protection Act, 2019 (Kenya) — Elaviko by Meridian smartOS.
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)]">
        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">1. Data Controller</h2>
          <p className="mt-2">
            Meridian smartOS, Nairobi, Kenya. Contact: meridiansmartos@gmail.com · WhatsApp +254 183 087 355.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">2. Lawful basis</h2>
          <p className="mt-2">
            We process personal data to perform our contract with you (providing Elaviko), with your consent (optional features like browser push), and for legitimate interests (security, fraud prevention, service integrity).
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">3. Customer data on vendor storefronts</h2>
          <p className="mt-2">
            Vendors using Elaviko collect names and phone numbers for guest checkout and memberships. Each vendor acts as controller of their own customers’ data. Elaviko processes that data strictly to host and isolate their store.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">4. Data subject rights</h2>
          <p className="mt-2">
            You have the right to be informed, to access, to rectify, to erase, to restrict processing, to data portability, and to object. Send requests to meridiansmartos@gmail.com; we respond within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">5. Security measures</h2>
          <p className="mt-2">
            Tenant isolation via Postgres RLS, Argon2id credential hashing, httpOnly session cookies, admin TOTP, audit logging of money actions and admin actions.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">6. Cross-border transfers</h2>
          <p className="mt-2">
            Data is hosted on infrastructure selected for reliability and security. Where data is stored outside Kenya, we ensure appropriate safeguards consistent with the Act.
          </p>
        </section>
      </div>
    </article>
  );
}