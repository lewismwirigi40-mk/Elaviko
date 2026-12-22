"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  matched?: boolean;
}

export function AiChat({
  surface = "vendor",
  initialMessages = [],
}: {
  surface?: "vendor" | "storefront" | "admin";
  initialMessages?: ChatMessage[];
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = input.trim();
    if (!question) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setLoading(true);
    try {
      const res = await api.post<{
        ok: boolean;
        matched: boolean;
        answer: string | null;
        message?: string;
      }>("/api/ai/ask", { question, locale: "en", surface });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.matched && res.answer
            ? res.answer
            : res.message ?? "No verified answer yet. Sent to Elaviko team.",
          matched: res.matched,
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof ApiClientError ? err.message : "Could not reach AI assistant";
      setMessages((prev) => [...prev, { role: "assistant", text: msg, matched: false }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[70vh] flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="py-8 text-center text-sm text-[var(--fg-muted)]">
            Ask about products, M-Pesa STK, memberships, debts, sheets, referrals, or billing.
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
              m.role === "user"
                ? "ml-auto bg-[var(--primary)] text-[var(--primary-fg)]"
                : "bg-[var(--bg-subtle)] text-[var(--fg)]"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-[var(--border)] p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          className="h-10 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
        <Button type="submit" loading={loading}>
          Send
        </Button>
      </form>
    </div>
  );
}