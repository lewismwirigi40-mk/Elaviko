"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiClientError } from "@/lib/api";

export interface AdminBlogRow {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  isPlaceholder: boolean;
  publishedAt: string | null;
}

export function BlogEditor({
  posts,
  onRefresh,
}: {
  posts: AdminBlogRow[];
  onRefresh: () => void;
}) {
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [contentMarkdown, setContentMarkdown] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/admin/blog", {
        slug,
        title,
        excerpt,
        contentMarkdown,
        tags: [],
        isPublished: true,
        isPlaceholder: false,
      });
      setSlug("");
      setTitle("");
      setExcerpt("");
      setContentMarkdown("");
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not create post");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Slug" required value={slug} onChange={(e) => setSlug(e.target.value)} />
          <Input label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <Input label="Excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
        <textarea
          rows={5}
          required
          value={contentMarkdown}
          onChange={(e) => setContentMarkdown(e.target.value)}
          placeholder="# Blog post content..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
        <Button type="submit" loading={busy}>
          Publish post
        </Button>
      </form>

      <div className="space-y-2">
        {posts.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
          >
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">{p.title}</p>
              <p className="text-xs text-[var(--fg-muted)]">{p.slug}</p>
            </div>
            <div className="flex items-center gap-2">
              {p.isPlaceholder && <Badge variant="warning">Seed</Badge>}
              <Badge variant={p.isPublished ? "success" : "neutral"}>
                {p.isPublished ? "Published" : "Draft"}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}