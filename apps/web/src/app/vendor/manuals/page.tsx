"use client";

import { ManualReader } from "@/components/vendor/ManualReader";

export default function VendorManualsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Manuals</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Scoped to your business type and tier. Print a branded PDF from any chapter.
        </p>
      </div>
      <ManualReader />
    </div>
  );
}