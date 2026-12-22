import Link from "next/link";

export function CtaBand() {
  return (
    <section className="border-t border-[var(--border)] bg-[var(--primary)] py-14 text-[var(--primary-fg)]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center md:flex-row md:text-left">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest opacity-80">
            Ready to sell smarter?
          </p>
          <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">
            Start your store today with 30 days of full Premium free.
          </h2>
          <p className="mt-2 text-sm opacity-85">
            No commission. No approval wait. Works on your phone and offline.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex h-12 items-center rounded-xl bg-white px-6 text-sm font-extrabold text-[#0A5C36] shadow-sm transition hover:opacity-95"
          >
            Create your store
          </Link>
          <Link
            href="/pricing"
            className="inline-flex h-12 items-center rounded-xl border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            View pricing
          </Link>
        </div>
      </div>
    </section>
  );
}