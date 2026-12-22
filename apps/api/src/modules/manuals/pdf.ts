import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

/**
 * Generates a branded HTML document (print-ready / browser "Save as PDF")
 * with the vendor's store branding. Keeps zero extra binary dependencies.
 */
export async function renderManualBrandedHtml(
  _tx: TenantDb,
  storeId: string,
  slug: string,
): Promise<{ fileName: string; html: string }> {
  const manual = await serviceDb.manual.findUnique({ where: { slug } });
  if (!manual || !manual.isPublished) {
    throw new AppError(404, "MANUAL_NOT_FOUND", "Manual chapter not found");
  }

  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    include: { settings: { where: { key: "branding" } } },
  });
  const branding = (store?.settings[0]?.value ?? {}) as {
    primaryColor?: string;
    accentColor?: string;
    logoUrl?: string;
  };

  const primary = branding.primaryColor ?? "#0A5C36";
  const accent = branding.accentColor ?? "#D4AF37";
  const storeName = store?.name ?? "Elaviko Store";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(manual.title)} — ${escapeHtml(storeName)}</title>
<style>
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #0B130E; margin: 0; padding: 32px; }
  header { border-bottom: 4px solid ${primary}; padding-bottom: 16px; margin-bottom: 24px; display:flex; align-items:center; gap:16px; }
  h1 { margin: 0; font-size: 24px; color: ${primary}; }
  .meta { color: #445A4C; font-size: 13px; }
  pre { white-space: pre-wrap; font-family: inherit; line-height: 1.6; font-size: 15px; }
  footer { margin-top: 40px; border-top: 1px solid #D8E2DC; padding-top: 12px; font-size: 12px; color: #445A4C; }
  .accent { color: ${accent}; font-weight: 700; }
</style>
</head>
<body>
  <header>
    ${branding.logoUrl ? `<img src="${escapeHtml(branding.logoUrl)}" alt="Logo" style="height:48px;border-radius:8px;" />` : ""}
    <div>
      <h1>${escapeHtml(manual.title)}</h1>
      <div class="meta">${escapeHtml(storeName)} · v${escapeHtml(manual.version)} · Chapter: ${escapeHtml(manual.chapterKey)}</div>
    </div>
  </header>
  <pre>${escapeHtml(manual.contentMarkdown)}</pre>
  <footer>
    <span class="accent">Powered by Meridian smartOS</span> · Elaviko
  </footer>
</body>
</html>`;

  return {
    fileName: `${manual.slug}-v${manual.version}.html`,
    html,
  };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}