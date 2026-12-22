"use client";

import { AiChat } from "@/components/vendor/AiChat";

export default function VendorAiPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">AI Assistant</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Verified answers only. If confidence is low, your question is queued for the Elaviko team.
        </p>
      </div>
      <AiChat surface="vendor" />
    </div>
  );
}