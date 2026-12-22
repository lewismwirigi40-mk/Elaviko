"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiClientError } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface SurveyQuestion {
  id: string;
  prompt: string;
  type: "single_choice" | "multi_choice" | "text";
  options: Array<{ value: string; label: string; businessType?: string }>;
  required: boolean;
}

interface Survey {
  id: string;
  version: number;
  title: string;
  questions: SurveyQuestion[];
}

export default function VendorOnboardingPage() {
  const router = useRouter();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api
      .get<{ ok: boolean; survey: Survey }>("/api/onboarding/survey")
      .then((res) => setSurvey(res.survey))
      .catch(() => setError("Could not load onboarding survey."));
  }, []);

  if (error) {
    return <p className="p-6 text-sm text-[var(--danger)]">{error}</p>;
  }
  if (!survey) {
    return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading survey...</p>;
  }

  const question = survey.questions[step];
  if (!question) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <p className="text-sm text-[var(--fg-muted)]">Survey has no questions.</p>
      </div>
    );
  }

  const isLast = step === survey.questions.length - 1;

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.post("/api/onboarding/submit", {
        surveyId: survey.id,
        answers,
      });
      router.push("/vendor");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save answers");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl py-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
        Step {step + 1} of {survey.questions.length}
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-[var(--fg)]">{question.prompt}</h1>

      <div className="mt-6 space-y-3">
        {question.type === "single_choice" &&
          question.options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setAnswers({ ...answers, [question.id]: opt.value })}
              className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition ${
                answers[question.id] === opt.value
                  ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--fg)]"
                  : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]"
              }`}
            >
              {opt.label}
            </button>
          ))}

        {question.type === "text" && (
          <Input
            value={String(answers[question.id] ?? "")}
            onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
          />
        )}
      </div>

      {error && <p className="mt-4 text-xs font-medium text-[var(--danger)]">{error}</p>}

      <div className="mt-8 flex justify-between">
        <Button
          type="button"
          variant="secondary"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          Back
        </Button>
        {!isLast ? (
          <Button
            type="button"
            disabled={question.required && !answers[question.id]}
            onClick={() => setStep((s) => s + 1)}
          >
            Next
          </Button>
        ) : (
          <Button type="button" loading={busy} onClick={() => void submit()}>
            Finish setup
          </Button>
        )}
      </div>
    </div>
  );
}