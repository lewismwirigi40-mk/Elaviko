"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { AdsEditor, type AdsData } from "@/components/admin/AdsEditor";

export default function AdminAdsPage() {
  const [ads, setAds] = useState<AdsData | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; ads: AdsData }>("/api/admin/homepage")
      .then((res) => setAds(res.ads));
  };

  useEffect(() => {
    load();
  }, []);

  if (!ads) return <p className="p-6 text-sm text-[var(--fg-muted)]">Loading ads settings...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Ads</h1>
      <p className="text-sm text-[var(--fg-muted)]">
        AdSense / Ad Manager snippet is shown in a small section of the home page only.
      </p>
      <AdsEditor ads={ads} onSaved={load} />
    </div>
  );
}