import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";

export interface BlogCardData {
  slug: string;
  title: string;
  excerpt: string | null;
  tags: string[];
  publishedAt: string | null;
  coverImageUrl: string | null;
}

export function BlogCard({ post }: { post: BlogCardData }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] transition hover:shadow-soft">
      {post.coverImageUrl && (
        <Link href={`/blog/${post.slug}`} className="block aspect-[16/9] overflow-hidden bg-[var(--bg-subtle)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.coverImageUrl} alt={post.title} className="h-full w-full object-cover" />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-1.5">
          {post.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="neutral">
              {tag}
            </Badge>
          ))}
        </div>
        <Link
          href={`/blog/${post.slug}`}
          className="mt-3 text-base font-bold leading-snug text-[var(--fg)] hover:text-[var(--primary)]"
        >
          {post.title}
        </Link>
        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
            {post.excerpt}
          </p>
        )}
        <p className="mt-4 text-[11px] text-[var(--fg-subtle)]">
          {post.publishedAt ? formatDate(post.publishedAt) : "Draft"}
        </p>
      </div>
    </article>
  );
}