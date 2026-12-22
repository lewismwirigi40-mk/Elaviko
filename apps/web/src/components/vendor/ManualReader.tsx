"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

interface ManualSummary {
  id: string;
  slug: string;
  title: string;
  chapterKey: string;
  version: string;
  summary: string | null;
}

interface ManualDetail extends ManualSummary {
  contentMarkdown: string;
  extraLinks: Array<{ label: string; url: string }>;
}

export function ManualReader() {
  const [manuals, setManuals] = useState<ManualSummary[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [detail, setDetail] = useState<ManualDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ ok: boolean; manuals: ManualSummary[] }>("/api/manuals")
      .then((res) => {
        setManuals(res.manuals);
        if (res.manuals[0]) setSelectedSlug(res.manuals[0].slug);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedSlug) return;
    setDetail(null);
    api
      .get<{ ok: boolean; manual: ManualDetail }>(`/api/manuals/${selectedSlug}`)
      .then((res) => setDetail(res.manual))
      .catch(() => {});
  }, [selectedSlug]);

  const printManual = () => {
    if (!selectedSlug) return;
    window.open(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5688"}/api/manuals/${selectedSlug}/print`,
      "_blank",
    );
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <aside className="space-y-1 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
          Chapters ({manuals.length})
        </p>
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {manuals.map((m) => (
            <button
              key={m.slug}
              type="button"
              onClick={() => setSelectedSlug(m.slug)}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                selectedSlug === m.slug
                  ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                  : "text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {m.title}
            </button>
          ))}
        </div>
      </aside>

      <section className="lg:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        {!detail ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-[var(--fg)]">{detail.title}</h2>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="neutral">v{detail.version}</Badge>
                  <Badge variant="primary">{detail.chapterKey}</Badge>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={printManual}>
                Download branded PDF
              </Button>
            </div>

            {detail.summary && (
              <p className="mb-4 text-sm text-[var(--fg-muted)]">{detail.summary}</p>
            )}

            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--fg)]">
              {detail.contentMarkdown}
            </pre>

            {detail.extraLinks.length > 0 && (
              <div className="mt-6 border-t border-[var(--border)] pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
                  Extra links
                </p>
                <ul className="space-y-1 text-sm">
                  {detail.extraLinks.map((l, i) => (
                    <li key={i}>
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[var(--primary)] hover:underline"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}