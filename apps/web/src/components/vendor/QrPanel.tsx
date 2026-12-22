"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

export function QrPanel({
  storeSlug,
  storeName,
  brandedAllowed,
  tables,
}: {
  storeSlug: string;
  storeName: string;
  brandedAllowed: boolean;
  tables?: Array<{ id: string; label: string }>;
}) {
  const baseUrl =
    (process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3688") +
    `/s/${storeSlug}`;
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const targetUrl = useMemo(() => {
    if (!selectedTable) return baseUrl;
    return `${baseUrl}?table=${encodeURIComponent(selectedTable)}`;
  }, [baseUrl, selectedTable]);

  const copyLink = async () => {
    await navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openPrint = () => {
    const w = window.open("", "_blank", "width=720,height=900");
    if (!w) return;
    const color = brandedAllowed ? "#0A5C36" : "#0B130E";
    const accent = brandedAllowed ? "#D4AF37" : "#445A4C";
    w.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>QR — ${escapeHtml(storeName)}</title>
<style>
  body { font-family: system-ui, sans-serif; text-align: center; padding: 48px; color: #0B130E; }
  .card { border: 3px solid ${color}; border-radius: 24px; padding: 32px; max-width: 420px; margin: 0 auto; }
  h1 { color: ${color}; font-size: 22px; margin: 0 0 8px; }
  p { color: ${accent}; font-size: 14px; margin: 0 0 20px; }
  .url { word-break: break-all; font-size: 12px; color: #445A4C; margin-top: 16px; }
  footer { margin-top: 24px; font-size: 11px; color: #445A4C; }
</style>
</head>
<body>
  <div class="card">
    <h1>${escapeHtml(storeName)}</h1>
    <p>${selectedTable ? `Table ${escapeHtml(selectedTable)}` : "Scan to order or book"}</p>
    <div style="font-size:48px;">▣</div>
    <div class="url">${escapeHtml(targetUrl)}</div>
  </div>
  <footer>${brandedAllowed ? "Branded QR · " : ""}Elaviko</footer>
</body>
</html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {brandedAllowed ? (
          <Badge variant="gold">Branded QR unlocked (Premium)</Badge>
        ) : (
          <Badge variant="neutral">Basic QR — upgrade for branded design</Badge>
        )}
      </div>

      {tables && tables.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={selectedTable === "" ? "primary" : "secondary"}
            onClick={() => setSelectedTable("")}
          >
            General store link
          </Button>
          {tables.map((t) => (
            <Button
              key={t.id}
              size="sm"
              variant={selectedTable === t.label ? "primary" : "secondary"}
              onClick={() => setSelectedTable(t.label)}
            >
              Table {t.label}
            </Button>
          ))}
        </div>
      )}

      <Input label="Store link" readOnly value={targetUrl} />

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void copyLink()}>{copied ? "Copied!" : "Copy link"}</Button>
        <Button variant="secondary" onClick={openPrint}>
          Print QR PDF
        </Button>
        <a
          href={targetUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--bg-subtle)]"
        >
          Open link
        </a>
      </div>
    </div>
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}