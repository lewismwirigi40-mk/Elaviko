"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { QueueBoard, type QueueTicketRow } from "@/components/vendor/QueueBoard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function VendorQueuePage() {
  const [tickets, setTickets] = useState<QueueTicketRow[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => {
    void api
      .get<{ ok: boolean; tickets: QueueTicketRow[] }>("/api/queue")
      .then((res) => setTickets(res.tickets));
  };

  useEffect(() => {
    load();
  }, []);

  const addTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/api/queue", {
        customerName: name.trim() || "Walk-in",
        customerPhone: phone.trim() || "0700000000",
      });
      setName("");
      setPhone("");
      load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Walk-in Queue</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Call the next customer, start service, and complete tickets.
        </p>
      </div>

      <form
        onSubmit={addTicket}
        className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-3"
      >
        <Input label="Customer name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Walk-in" />
        <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0700000000" />
        <div className="flex items-end">
          <Button type="submit" className="w-full" loading={busy}>
            Add to queue
          </Button>
        </div>
      </form>

      <QueueBoard tickets={tickets} onRefresh={load} />
    </div>
  );
}