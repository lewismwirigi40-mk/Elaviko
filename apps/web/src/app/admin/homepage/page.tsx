"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { HomepageEditor, type HomepageData } from "@/components/admin/HomepageEditor";

export default function AdminHomepagePage() {
  const [homepage, setHomepage] = useState<HomepageData | null>(null);
  const [ads, setAds] = useState<{
    adsenseClientId: string | null;
    adsenseSlotId: string | null;
    customSnippet: string | null;
    isEnabled: boolean;
  } | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; homepage: HomepageData; ads: typeof ads }>("/api/admin/homepage")
      .then((res) => {
        setHomepage(res.homepage);
        setAds(res.ads);
      });
  };

  useEffect(() => {
    load();
  }, []);

  if (!homepage) return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading homepage settings...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Homepage &amp; ads</h1>
      <HomepageEditor homepage={homepage} onSaved={load} />
      {ads && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <p className="text-sm font-semibold text-[var(--fg)]">Ads status</p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            {ads.isEnabled ? "AdSense / Ad Manager snippet is active on the homepage." : "Ads are currently disabled."}
          </p>
        </div>
      )}
    </div>
  );
}