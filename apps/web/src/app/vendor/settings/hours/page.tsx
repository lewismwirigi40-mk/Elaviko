"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";

interface DayHours {
  day: number;
  open: string | null;
  close: string | null;
  closed: boolean;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function HoursSettingsPage() {
  const [days, setDays] = useState<DayHours[]>(
    DAY_NAMES.map((_, day) => ({ day, open: "08:00", close: "18:00", closed: day === 0 })),
  );
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void api
      .get<{ ok: boolean; settings: { hours?: { days: DayHours[] } } }>("/api/stores/me")
      .then((res) => {
        if (res.settings.hours?.days) setDays(res.settings.hours.days);
      });
  }, []);

  const updateDay = (day: number, patch: Partial<DayHours>) => {
    setDays((prev) => prev.map((d) => (d.day === day ? { ...d, ...patch } : d)));
  };

  const save = async () => {
    setBusy(true);
    setSaved(false);
    try {
      await api.put("/api/stores/me/hours", { timezone: "Africa/Nairobi", days });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Store hours</h1>
      {days.map((d) => (
        <div key={d.day} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
          <span className="w-24 text-sm font-semibold text-[var(--fg)]">{DAY_NAMES[d.day]}</span>
          {d.closed ? (
            <span className="text-xs text-[var(--fg-muted)]">Closed</span>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={d.open ?? "08:00"}
                onChange={(e) => updateDay(d.day, { open: e.target.value })}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--fg)]"
              />
              <span className="text-xs text-[var(--fg-muted)]">to</span>
              <input
                type="time"
                value={d.close ?? "18:00"}
                onChange={(e) => updateDay(d.day, { close: e.target.value })}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--fg)]"
              />
            </div>
          )}
          <Switch
            checked={!d.closed}
            onChange={(v) => updateDay(d.day, { closed: !v })}
            label="Open"
          />
        </div>
      ))}
      {saved && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Hours saved.</p>}
      <Button loading={busy} onClick={() => void save()}>Save hours</Button>
    </div>
  );
}