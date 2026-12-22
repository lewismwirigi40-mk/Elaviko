"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "Does Elaviko take a commission from my sales?",
    a: "No. Elaviko charges zero commission on your sales. Customer M-Pesa payments go directly into your own Safaricom Daraja shortcode once you add your credentials. You only pay your monthly or annual subscription.",
  },
  {
    q: "How does the 30-day Premium trial work?",
    a: "Every new store gets 30 days of full Premium features immediately after signup — no admin approval needed. You will get reminders before expiry. After the trial, choose Free, Basic, Premium, or Lifetime. Your data is never deleted.",
  },
  {
    q: "Can I use Elaviko offline?",
    a: "Yes. Elaviko is an installable Progressive Web App (PWA). Your catalog, store info, order history, manuals, and cached reports stay available offline. Sheet rows and product drafts queue and sync when you reconnect.",
  },
  {
    q: "How do customers pay?",
    a: "You can enable your own M-Pesa Daraja STK push so customers get a payment prompt on their phone at checkout, or show manual payment instructions. Customers check out as guests with just their name and phone.",
  },
  {
    q: "How do referrals work?",
    a: "Share your referral code. When a referred store completes its grace period and makes a successful payment, it counts. 3 referrals gives 1 month free, 10 brings the total to 3 months, and 25 brings it to 12 months. Premium doubles referral free days.",
  },
  {
    q: "Does Elaviko work for salons, restaurants, cosmetics, and retail?",
    a: "Yes. Choose your business type during the quick signup survey: Salon/Barber gets calendars, provider schedules, and queues; Hotel/Restaurant gets digital menu, table QR, delivery zones, and live kitchen board; Cosmetics gets shade/size variants, expiry risk, and gift cards; Retail gets cashier, suppliers, stock-take, and branch transfers.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
          Frequently asked questions
        </p>
        <h2 className="mt-2 text-3xl font-extrabold text-[var(--fg)]">
          Everything you need to know
        </h2>
      </div>

      <div className="mt-8 space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = open === idx;
          return (
            <div
              key={item.q}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]"
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="text-sm font-semibold text-[var(--fg)]">{item.q}</span>
                <span className="text-lg font-bold text-[var(--primary)]">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-[var(--border)] px-5 py-4 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}