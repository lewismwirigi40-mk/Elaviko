"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiClientError } from "@/lib/api";

export interface AdminManualRow {
  id: string;
  slug: string;
  title: string;
  chapterKey: string;
  version: string;
  isPublished: boolean;
  updatedAt: string;
}

export function ManualEditor({
  manuals,
  onRefresh,
}: {
  manuals: AdminManualRow[];
  onRefresh: () => void;
}) {
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [chapterKey, setChapterKey] = useState("general");
  const [contentMarkdown, setContentMarkdown] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/admin/manuals", {
        slug,
        title,
        chapterKey,
        version: "1.0.0",
        contentMarkdown,
        scope: { businessTypes: [], tiers: [], locale: "en" },
        extraLinks: [],
        isPublished: true,
      });
      setSlug("");
      setTitle("");
      setContentMarkdown("");
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not create manual");
    } finally {
      setBusy(false);
    }
  };

  const publish = async (manualId: string) => {
    await api.post("/api/admin/manuals/publish", { manualId, notifyVendors: true });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input label="Slug" required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="general-new-chapter" />
          <Input label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input label="Chapter key" value={chapterKey} onChange={(e) => setChapterKey(e.target.value)} />
        </div>
        <textarea
          rows={4}
          required
          value={contentMarkdown}
          onChange={(e) => setContentMarkdown(e.target.value)}
          placeholder="# Chapter markdown content..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
        <Button type="submit" loading={busy}>
          Create manual
        </Button>
      </form>

      <div className="space-y-2">
        {manuals.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
          >
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">{m.title}</p>
              <p className="text-xs text-[var(--fg-muted)]">
                {m.slug} · v{m.version} · {m.chapterKey}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={m.isPublished ? "success" : "warning"}>
                {m.isPublished ? "Published" : "Draft"}
              </Badge>
              {!m.isPublished && (
                <Button size="sm" onClick={() => void publish(m.id)}>
                  Publish & notify
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}