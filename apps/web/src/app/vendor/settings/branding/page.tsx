"use client";

import { useEffect, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "@/components/vendor/ImageUploader";

export default function BrandingSettingsPage() {
  const [form, setForm] = useState({
    primaryColor: "#0A5C36",
    accentColor: "#D4AF37",
    tagline: "",
    about: "",
  });
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api
      .get<{
        ok: boolean;
        settings: {
          branding: {
            primaryColor?: string;
            accentColor?: string;
            tagline?: string;
            about?: string;
            logoUrl?: string | null;
            heroImageUrl?: string | null;
          };
        };
      }>("/api/stores/me")
      .then((res) => {
        const b = res.settings.branding;
        setForm({
          primaryColor: b.primaryColor ?? "#0A5C36",
          accentColor: b.accentColor ?? "#D4AF37",
          tagline: b.tagline ?? "",
          about: b.about ?? "",
        });
        setLogoUrl(b.logoUrl ?? null);
        setHeroImageUrl(b.heroImageUrl ?? null);
      });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setBusy(true);
    try {
      await api.put("/api/stores/me/branding", {
        ...form,
        logoUrl,
        heroImageUrl,
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Branding</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Primary color"
          value={form.primaryColor}
          onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
        />
        <Input
          label="Accent color"
          value={form.accentColor}
          onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
        />
      </div>
      <Input
        label="Tagline"
        value={form.tagline}
        onChange={(e) => setForm({ ...form, tagline: e.target.value })}
      />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">About</label>
        <textarea
          rows={3}
          value={form.about}
          onChange={(e) => setForm({ ...form, about: e.target.value })}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
      </div>

      <div>
        <p className="mb-1.5 text-sm font-medium text-[var(--fg)]">Logo</p>
        <ImageUploader
          value={logoUrl ? [logoUrl] : []}
          onChange={(urls) => setLogoUrl(urls[0] ?? null)}
          maxImages={1}
        />
      </div>

      <div>
        <p className="mb-1.5 text-sm font-medium text-[var(--fg)]">Hero image</p>
        <ImageUploader
          value={heroImageUrl ? [heroImageUrl] : []}
          onChange={(urls) => setHeroImageUrl(urls[0] ?? null)}
          maxImages={1}
        />
      </div>

      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      {saved && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Branding saved.</p>}

      <Button type="submit" loading={busy}>
        Save branding
      </Button>
    </form>
  );
}