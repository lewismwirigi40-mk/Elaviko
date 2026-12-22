"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { SheetEditor, type SheetData } from "@/components/vendor/SheetEditor";
import { Button } from "@/components/ui/Button";

export default function VendorSheetDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [sheet, setSheet] = useState<SheetData | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; sheet: SheetData }>(`/api/sheets/${params.id}`)
      .then((res) => setSheet(res.sheet));
  };

  useEffect(() => {
    load();
  }, [params.id]);

  if (!sheet) {
    return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading sheet...</p>;
  }

  const exportCsv = () => {
    window.open(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5688"}/api/sheets/${sheet.id}/export?format=csv`,
      "_blank",
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button variant="secondary" size="sm" onClick={() => router.push("/vendor/sheets")}>
            ← Back
          </Button>
          <h1 className="mt-2 text-2xl font-extrabold text-[var(--fg)]">{sheet.name}</h1>
        </div>
        <Button variant="secondary" size="sm" onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      <SheetEditor sheet={sheet} onRefresh={load} />
    </div>
  );
}