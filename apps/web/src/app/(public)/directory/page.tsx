import Link from "next/link";
import { serviceDb } from "@elaviko/db";
import { buildPageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Store Directory — Elaviko",
  description:
    "Browse opt-in Elaviko storefronts across Kenya. Discover salons, restaurants, cosmetics, and retail stores you can order from online.",
  path: "/directory",
});

export default async function DirectoryPage() {
  const stores = await serviceDb.store.findMany({
    where: { isDirectoryListed: true },
    orderBy: { createdAt: "desc" },
    take: 60,
    include: {
      settings: { where: { key: "branding" } },
    },
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
          Store Directory
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[var(--fg)] md:text-4xl">
          Shop local businesses powered by Elaviko
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--fg-muted)]">
          Vendors opt in to appear here. Open any store to order or book online.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stores.map((store) => {
          const branding = (store.settings[0]?.value ?? {}) as {
            tagline?: string;
            primaryColor?: string;
          };
          return (
            <Link
              key={store.id}
              href={`/s/${store.slug}`}
              className="group rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 transition hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-base font-extrabold text-white"
                  style={{ backgroundColor: branding.primaryColor ?? "#0A5C36" }}
                >
                  {store.name.slice(0, 1).toUpperCase()}
                </div>
                <Badge variant="primary">{store.businessType}</Badge>
              </div>
              <h2 className="mt-4 text-base font-bold text-[var(--fg)] group-hover:text-[var(--primary)]">
                {store.name}
              </h2>
              {branding.tagline && (
                <p className="mt-1 text-xs text-[var(--fg-muted)]">{branding.tagline}</p>
              )}
              <p className="mt-2 text-xs text-[var(--fg-subtle)]">
                {store.locationText ?? "Kenya"}
              </p>
            </Link>
          );
        })}
        {stores.length === 0 && (
          <p className="col-span-full py-12 text-center text-sm text-[var(--fg-muted)]">
            No stores have opted into the directory yet.
          </p>
        )}
      </div>
    </section>
  );
}