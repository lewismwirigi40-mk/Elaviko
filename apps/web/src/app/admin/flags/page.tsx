"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Switch } from "@/components/ui/Switch";
import { Card } from "@/components/ui/Card";

interface FlagRow {
  id: string;
  key: string;
  description: string | null;
  enabledForAll: boolean;
  enabledTiers: string[];
}

export default function AdminFlagsPage() {
  const [flags, setFlags] = useState<FlagRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; flags: FlagRow[] }>("/api/admin/flags")
      .then((res) => setFlags(res.flags));
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (flag: FlagRow) => {
    await api.put("/api/admin/flags", {
      key: flag.key,
      description: flag.description ?? undefined,
      enabledForAll: !flag.enabledForAll,
      enabledStoreIds: [],
      enabledTiers: flag.enabledTiers,
    });
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Feature flags</h1>
      <div className="space-y-3">
        {flags.map((f) => (
          <Card key={f.id}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[var(--fg)]">{f.key}</p>
                <p className="text-xs text-[var(--fg-muted)]">{f.description}</p>
              </div>
              <Switch checked={f.enabledForAll} onChange={() => void toggle(f)} label="Enabled" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}