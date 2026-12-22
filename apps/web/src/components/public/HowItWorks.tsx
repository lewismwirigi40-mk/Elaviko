const steps = [
  {
    n: "01",
    title: "Create your store in minutes",
    body: "Answer a short one-question-per-screen survey. We set up your storefront, portal, and 30-day Premium trial instantly — no admin approval needed.",
  },
  {
    n: "02",
    title: "Add products, services & photos",
    body: "Upload from your phone or computer, set variants, stock, preparation times, and categories. Your storefront link is ready to share on WhatsApp.",
  },
  {
    n: "03",
    title: "Get paid directly with M-Pesa",
    body: "Connect your own Safaricom Daraja shortcode and collect via STK push directly to your number. Zero commission on every sale.",
  },
  {
    n: "04",
    title: "Manage operations & grow",
    body: "Orders, bookings, members, debts, stock, sheets, reports, referrals, and AI answers — all in one premium mobile-first PWA that works offline.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
          How Elaviko works
        </p>
        <h2 className="mt-2 text-3xl font-extrabold text-[var(--fg)]">
          From first sale to full business control
        </h2>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {steps.map((s) => (
          <div
            key={s.n}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
          >
            <span className="text-xs font-extrabold tracking-widest text-[var(--accent)]">
              {s.n}
            </span>
            <h3 className="mt-2 text-lg font-bold text-[var(--fg)]">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}