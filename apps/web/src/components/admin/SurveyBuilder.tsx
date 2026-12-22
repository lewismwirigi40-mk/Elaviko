"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

interface SurveyQuestion {
  id: string;
  prompt: string;
  type: "single_choice" | "multi_choice" | "text";
  options: Array<{ value: string; label: string }>;
  required: boolean;
}

export function SurveyBuilder({ currentVersion, onSaved }: { currentVersion: number; onSaved: () => void }) {
  const [title, setTitle] = useState("Tell us about your business");
  const [questions, setQuestions] = useState<SurveyQuestion[]>([
    {
      id: "business_type",
      prompt: "What type of business do you run?",
      type: "single_choice",
      required: true,
      options: [
        { value: "salon", label: "Salon / Barber" },
        { value: "hotel", label: "Hotel / Restaurant / Catering" },
        { value: "cosmetics", label: "Cosmetics / Beauty" },
        { value: "retail", label: "Retail / Wholesale" },
      ],
    },
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addTextQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: `q_${Date.now()}`,
        prompt: "New question",
        type: "text",
        options: [],
        required: false,
      },
    ]);
  };

  const save = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/admin/survey", {
        version: currentVersion + 1,
        title,
        questions,
        isActive: true,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <Input label="Survey title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <div className="space-y-3">
        {questions.map((q, i) => (
          <div key={q.id} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--fg-muted)]">Question {i + 1}</span>
              <span className="text-xs text-[var(--fg-subtle)]">{q.type}</span>
            </div>
            <Input
              className="mt-2"
              value={q.prompt}
              onChange={(e) => {
                const copy = [...questions];
                copy[i] = { ...q, prompt: e.target.value };
                setQuestions(copy);
              }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={addTextQuestion}>
          Add text question
        </Button>
        <Button type="button" loading={busy} onClick={() => void save()}>
          Publish v{currentVersion + 1}
        </Button>
      </div>
      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
    </div>
  );
}