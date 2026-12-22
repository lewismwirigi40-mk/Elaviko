import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold text-[var(--primary)]">Elaviko</p>
          <p className="mt-2 text-sm font-medium text-[var(--fg)]">Sell. Manage. Grow.</p>
          <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
            Enabling Local and Venture Businesses through Integrated Knowledge and Operations.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">Product</p>
          <ul className="mt-3 space-y-1.5 text-sm text-[var(--fg-muted)]">
            <li><Link href="/how-it-works" className="hover:text-[var(--primary)]">How it works</Link></li>
            <li><Link href="/pricing" className="hover:text-[var(--primary)]">Pricing</Link></li>
            <li><Link href="/directory" className="hover:text-[var(--primary)]">Store directory</Link></li>
            <li><Link href="/blog" className="hover:text-[var(--primary)]">Blog</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">Company</p>
          <ul className="mt-3 space-y-1.5 text-sm text-[var(--fg-muted)]">
            <li><Link href="/faq" className="hover:text-[var(--primary)]">FAQ</Link></li>
            <li><Link href="/contact" className="hover:text-[var(--primary)]">Contact</Link></li>
            <li><Link href="/terms" className="hover:text-[var(--primary)]">Terms of service</Link></li>
            <li><Link href="/privacy" className="hover:text-[var(--primary)]">Privacy policy</Link></li>
            <li><Link href="/kdpa" className="hover:text-[var(--primary)]">Kenya Data Protection Act</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">Contact</p>
          <ul className="mt-3 space-y-1.5 text-sm text-[var(--fg-muted)]">
            <li>
              <a href="https://wa.me/254183087355" target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">
                WhatsApp +254 183 087 355
              </a>
            </li>
            <li>
              <a href="mailto:meridiansmartos@gmail.com" className="hover:text-[var(--primary)]">
                meridiansmartos@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border)] px-4 py-4 text-center text-xs text-[var(--fg-muted)]">
        © {new Date().getFullYear()} Elaviko · Powered by Meridian smartOS
      </div>
    </footer>
  );
}