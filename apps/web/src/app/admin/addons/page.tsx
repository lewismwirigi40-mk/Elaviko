"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { formatKes } from "@/lib/format";

interface AddonRow {
  id: string;
  key: string;
  name: string;
  description: string | null;
  priceMonthlyKes: number;
  isActive: boolean;
}

export default function AdminAddonsPage() {
  const [addons, setAddons] = useState<AddonRow[]>([]);

  useEffect(() => {
    void api
      .get<{ ok: boolean; addons: AddonRow[] }>("/api/admin/addons")
      .then((res) => setAddons(res.addons));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Add-ons</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {addons.map((a) => (
          <Card key={a.id}>
            <div className="flex justify-between">
              <p className="text-sm font-bold text-[var(--fg)]">{a.name}</p>
              <span className="text-sm font-bold text-[var(--primary)]">
                {formatKes(a.priceMonthlyKes)}/mo
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">{a.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}