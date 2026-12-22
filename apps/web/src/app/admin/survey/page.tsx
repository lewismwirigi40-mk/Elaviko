"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { SurveyBuilder } from "@/components/admin/SurveyBuilder";
import { Card } from "@/components/ui/Card";

interface SurveyVersion {
  id: string;
  version: number;
  title: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminSurveyPage() {
  const [versions, setVersions] = useState<SurveyVersion[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; versions: SurveyVersion[] }>("/api/admin/survey")
      .then((res) => setVersions(res.versions));
  };

  useEffect(() => {
    load();
  }, []);

  const currentVersion = versions[0]?.version ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Survey builder</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          One-question-per-screen onboarding survey, editable and versioned.
        </p>
      </div>

      <Card>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
          Existing versions
        </p>
        <ul className="mt-2 space-y-1 text-sm">
          {versions.map((v) => (
            <li key={v.id} className="text-[var(--fg-muted)]">
              v{v.version} · {v.title} {v.isActive ? "(active)" : ""}
            </li>
          ))}
        </ul>
      </Card>

      <SurveyBuilder currentVersion={currentVersion} onSaved={load} />
    </div>
  );
}