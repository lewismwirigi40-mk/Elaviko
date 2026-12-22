"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export default function VendorNotificationsPage() {
  const [items, setItems] = useState<NotificationRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; items: NotificationRow[] }>("/api/notifications?pageSize=100")
      .then((res) => setItems(res.items));
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await api.post("/api/notifications/read-all");
    load();
  };

  const markOne = async (id: string) => {
    await api.post(`/api/notifications/${id}/read`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--fg)]">Notifications</h1>
          <p className="text-sm text-[var(--fg-muted)]">
            Saved before real-time push, plus browser push and notification sound.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void markAll()}>
          Mark all read
        </Button>
      </div>

      <div className="space-y-2">
        {items.map((n) => (
          <div
            key={n.id}
            className={`rounded-2xl border p-4 ${
              n.readAt
                ? "border-[var(--border)] bg-[var(--bg-elevated)]"
                : "border-[var(--primary)]/40 bg-[var(--primary)]/5"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[var(--fg)]">{n.title}</span>
                <Badge variant={n.readAt ? "neutral" : "primary"}>{n.type}</Badge>
              </div>
              <span className="text-[11px] text-[var(--fg-subtle)]">
                {formatDateTime(n.createdAt)}
              </span>
            </div>
            <p className="mt-1 text-sm text-[var(--fg-muted)]">{n.body}</p>
            {!n.readAt && (
              <div className="mt-2">
                <Button size="sm" variant="secondary" onClick={() => void markOne(n.id)}>
                  Mark read
                </Button>
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--fg-muted)]">
            No notifications yet.
          </p>
        )}
      </div>
    </div>
  );
}