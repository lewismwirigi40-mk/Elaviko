import { serviceDb } from "@elaviko/db";
import { buildPageMetadata } from "@/lib/seo";
import { BlogCard } from "@/components/public/BlogCard";
import { CtaBand } from "@/components/public/CtaBand";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Blog — Elaviko",
  description:
    "Practical guides and insights for Kenyan SMEs: M-Pesa payments, stock, memberships, pricing psychology, and growing your business online.",
  path: "/blog",
});

export default async function BlogIndexPage() {
  const posts = await serviceDb.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-14 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
          Elaviko Blog
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-[var(--fg)]">
          Playbooks for modern East African businesses
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--fg-muted)]">
          Real, practical advice on selling online, M-Pesa, operations, and growth.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogCard
            key={post.id}
            post={{
              slug: post.slug,
              title: post.title,
              excerpt: post.excerpt,
              tags: post.tags,
              publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
              coverImageUrl: post.coverImageUrl,
            }}
          />
        ))}
        {posts.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-[var(--fg-muted)]">
            No posts published yet.
          </p>
        )}
      </section>
      <CtaBand />
    </>
  );
}