import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Terms of Service — Elaviko",
  description:
    "Elaviko terms of service: accounts, subscriptions, M-Pesa payments, zero commission, data ownership, and acceptable use.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold text-[var(--fg)]">Terms of Service</h1>
      <p className="mt-2 text-xs text-[var(--fg-subtle)]">
        Last updated: {new Date().getFullYear()}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)]">
        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">1. The Service</h2>
          <p className="mt-2">
            Elaviko is a multi-tenant SaaS PWA operated by Meridian smartOS (“we”, “us”, “our”) that provides storefronts, vendor portals, order and payment management, bookkeeping tools, and related features to businesses in Kenya and East Africa. By creating an account or using the service you agree to these Terms.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">2. Accounts &amp; Access</h2>
          <p className="mt-2">
            You must provide accurate registration details. New stores are created automatically with a 30-day Premium trial; we may lock, restrict, or suspend accounts for abuse, fraud, non-payment, or violation of law.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">3. Subscriptions &amp; Billing</h2>
          <p className="mt-2">
            Paid plans (Basic, Premium, Lifetime) are billed in Kenyan Shillings as shown on our pricing page. Annual plans include two free months. At the end of a trial or paid cycle you must choose a plan; if you do not, your vendor portal is locked behind pricing while your data remains frozen and exportable. Storefronts pause new orders 7 days after grace expiry.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">4. Payments &amp; Zero Commission</h2>
          <p className="mt-2">
            Elaviko does not take commission on sales. Customer payments made through your own M-Pesa Daraja shortcode settle directly with you. Platform subscription payments are collected through the platform’s M-Pesa credentials. You are solely responsible for tax compliance, customer refunds, and disputes.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">5. Your Data</h2>
          <p className="mt-2">
            You own the business data you enter. We store it securely with tenant isolation. Data is never sold. We handle personal data in accordance with the Kenya Data Protection Act (see our Privacy Policy and KDPA notice).
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">6. Acceptable Use</h2>
          <p className="mt-2">
            You agree not to sell illegal goods or services, upload malware, attempt to break tenant isolation, abuse referrals (including self-referral or fake accounts), or misuse the AI assistant.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">7. AI Assistant</h2>
          <p className="mt-2">
            AI answers come from verified, admin-reviewed entries. Below confidence threshold, questions are queued for review rather than guessed. AI answers are guidance, not legal or financial advice.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">8. Limitation of Liability</h2>
          <p className="mt-2">
            The service is provided “as is”. To the maximum extent permitted by law, Meridian smartOS is not liable for indirect or consequential losses, including lost profits or data loss caused by factors outside our control.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--fg)]">9. Contact</h2>
          <p className="mt-2">
            Questions about these Terms: meridiansmartos@gmail.com or WhatsApp +254 183 087 355.
          </p>
        </section>
      </div>
    </article>
  );
}