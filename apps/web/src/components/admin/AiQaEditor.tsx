"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api, ApiClientError } from "@/lib/api";

export interface AiQaRow {
  id: string;
  question: string;
  answer: string;
  category: string;
  isApproved: boolean;
  isVerified: boolean;
  usageCount: number;
}

export function AiQaEditor({
  qas,
  onRefresh,
}: {
  qas: AiQaRow[];
  onRefresh: () => void;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("general");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/admin/ai/qas", {
        question,
        answer,
        category,
        businessTypes: [],
        tiers: [],
        locale: "en",
        isMoneyOrPolicy: false,
        isVerified: true,
        isApproved: true,
      });
      setQuestion("");
      setAnswer("");
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not create Q&A");
    } finally {
      setBusy(false);
    }
  };

  const approve = async (id: string) => {
    await api.post(`/api/admin/ai/qas/${id}/approve`);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-3">
        <Input label="Question" required value={question} onChange={(e) => setQuestion(e.target.value)} />
        <textarea
          rows={3}
          required
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Verified answer..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
        <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
        <Button type="submit" loading={busy}>
          Add approved Q&A
        </Button>
      </form>

      <div className="space-y-2">
        {qas.map((qa) => (
          <div
            key={qa.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">{qa.question}</p>
                <p className="mt-1 text-xs text-[var(--fg-muted)]">{qa.answer}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant="neutral">{qa.category}</Badge>
                  {qa.isApproved ? (
                    <Badge variant="success">Approved</Badge>
                  ) : (
                    <Badge variant="warning">Pending</Badge>
                  )}
                  <span className="text-[10px] text-[var(--fg-subtle)]">
                    used {qa.usageCount}×
                  </span>
                </div>
              </div>
              {!qa.isApproved && (
                <Button size="sm" onClick={() => void approve(qa.id)}>
                  Approve
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}