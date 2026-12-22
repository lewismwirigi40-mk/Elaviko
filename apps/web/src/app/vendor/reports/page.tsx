"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ReportCards, type ReportSummaryData } from "@/components/vendor/ReportCards";
import { Skeleton } from "@/components/ui/Skeleton";

export default function VendorReportsPage() {
  const [summary, setSummary] = useState<ReportSummaryData | null>(null);

  useEffect(() => {
    void api
      .get<{ ok: boolean; summary: ReportSummaryData }>("/api/reports/summary")
      .then((res) => setSummary(res.summary));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Reports</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Sales by period, payment method, top and slow items, plus reconciliation counts.
        </p>
      </div>
      {!summary ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <ReportCards summary={summary} />
      )}
    </div>
  );
}