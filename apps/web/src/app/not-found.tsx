import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-6 text-center">
      <div className="text-5xl font-extrabold tracking-tight text-[var(--primary)]">404</div>
      <h1 className="mt-4 text-2xl font-bold text-[var(--fg)]">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--fg-muted)]">
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-xl bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]"
      >
        Back to Elaviko
      </Link>
    </main>
  );
}
