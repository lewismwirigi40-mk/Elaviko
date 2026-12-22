"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { BlogEditor, type AdminBlogRow } from "@/components/admin/BlogEditor";

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<AdminBlogRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; posts: AdminBlogRow[] }>("/api/admin/blog")
      .then((res) => setPosts(res.posts));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Blog</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Publish SEO blog posts for the public marketing site.
        </p>
      </div>
      <BlogEditor posts={posts} onRefresh={load} />
    </div>
  );
}