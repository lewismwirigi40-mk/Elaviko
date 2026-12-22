"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { AiQaEditor, type AiQaRow } from "@/components/admin/AiQaEditor";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";

interface QueueItem {
  id: string;
  question: string;
  locale: string;
  surface: string;
  createdAt: string;
}

export default function AdminAiPage() {
  const [qas, setQas] = useState<AiQaRow[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [draftAnswer, setDraftAnswer] = useState<Record<string, string>>({});

  const load = () => {
    void api
      .get<{ ok: boolean; items: AiQaRow[] }>("/api/admin/ai/qas?pageSize=100")
      .then((res) => setQas(res.items));
    void api
      .get<{ ok: boolean; items: QueueItem[] }>("/api/admin/ai/queue?pageSize=100")
      .then((res) => setQueue(res.items));
  };

  useEffect(() => {
    load();
  }, []);

  const answerItem = async (item: QueueItem) => {
    const answer = draftAnswer[item.id]?.trim();
    if (!answer) return;
    await api.post("/api/admin/ai/queue/answer", {
      queueId: item.id,
      answer,
      category: "general",
      businessTypes: [],
      tiers: [],
      locale: item.locale,
      isMoneyOrPolicy: false,
      reuseForSimilar: true,
    });
    setDraftAnswer((prev) => ({ ...prev, [item.id]: "" }));
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">AI Q&amp;A &amp; queue</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Approved answers are reused automatically. Unmatched questions are queued here for admin review.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--fg)]">Queued questions ({queue.length})</h2>
        {queue.map((item) => (
          <Card key={item.id}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--fg)]">{item.question}</p>
              <span className="text-[11px] text-[var(--fg-subtle)]">
                {item.surface} · {formatDateTime(item.createdAt)}
              </span>
            </div>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                value={draftAnswer[item.id] ?? ""}
                onChange={(e) =>
                  setDraftAnswer((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
                placeholder="Write the verified answer..."
                className="h-9 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
              <Button size="sm" onClick={() => void answerItem(item)}>
                Answer &amp; reuse
              </Button>
            </div>
          </Card>
        ))}
        {queue.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--fg-muted)]">
            No queued AI questions.
          </p>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--fg)]">Approved Q&amp;As ({qas.length})</h2>
        <AiQaEditor qas={qas} onRefresh={load} />
      </section>
    </div>
  );
}