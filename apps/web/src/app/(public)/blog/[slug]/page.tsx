import { notFound } from "next/navigation";
import { serviceDb } from "@elaviko/db";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { CtaBand } from "@/components/public/CtaBand";
import { StructuredData } from "@/components/public/StructuredData";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = await serviceDb.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post) {
    return buildPageMetadata({ title: "Post not found — Elaviko", description: "" });
  }
  return buildPageMetadata({
    title: post.seoTitle ?? `${post.title} — Elaviko`,
    description: post.seoDescription ?? post.excerpt ?? "",
    path: `/blog/${post.slug}`,
    image: post.coverImageUrl ?? undefined,
  });
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await serviceDb.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post || !post.isPublished) notFound();

  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt ?? "",
          datePublished: post.publishedAt?.toISOString(),
          author: { "@type": "Organization", name: "Elaviko" },
          mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
        }}
      />

      <article className="mx-auto max-w-3xl px-4 py-14">
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="neutral">
              {tag}
            </Badge>
          ))}
        </div>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[var(--fg)] md:text-4xl">
          {post.title}
        </h1>
        <p className="mt-2 text-xs text-[var(--fg-subtle)]">
          {post.publishedAt ? formatDate(post.publishedAt) : ""}
        </p>

        {post.coverImageUrl && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--border)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.coverImageUrl} alt={post.title} className="w-full object-cover" />
          </div>
        )}

        <div className="prose prose-sm mt-8 max-w-none whitespace-pre-wrap text-[var(--fg)]">
          {post.contentMarkdown}
        </div>
      </article>

      <CtaBand />
    </>
  );
}