"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useWsEvent } from "@/components/ws/useWs";
import { useNotificationSound } from "./useNotificationSound";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export function NotificationBell({ href = "/vendor/notifications" }: { href?: string }) {
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);

  const load = async () => {
    try {
      const res = await api.get<{ ok: boolean; items: NotificationItem[]; total: number }>(
        "/api/notifications?unreadOnly=true&pageSize=10",
      );
      setItems(res.items);
      setUnread(res.total);
    } catch {
      // not logged in
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useNotificationSound(() => {
    void load();
  });

  useWsEvent((event) => {
    if (event.type === "notification") {
      void load();
    }
  });

  const markAllRead = async () => {
    try {
      await api.post("/api/notifications/read-all");
      setUnread(0);
      setItems([]);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)] transition hover:bg-[var(--bg-subtle)]"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 shadow-soft">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--fg)]">Notifications</span>
            <button
              type="button"
              onClick={markAllRead}
              className="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              Mark all read
            </button>
          </div>
          {items.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--fg-muted)]">
              No unread notifications
            </p>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {items.map((n) => (
                <li
                  key={n.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5"
                >
                  <p className="text-xs font-semibold text-[var(--fg)]">{n.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--fg-muted)]">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-2 border-t border-[var(--border)] pt-2 text-right">
            <Link
              href={href}
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              View all
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}