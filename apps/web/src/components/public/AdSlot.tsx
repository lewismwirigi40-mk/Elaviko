"use client";

import { useEffect, useRef } from "react";

export interface AdSlotData {
  isEnabled: boolean;
  adsenseClientId?: string | null;
  adsenseSlotId?: string | null;
  customSnippet?: string | null;
}

export function AdSlot({ ads }: { ads: AdSlotData | null }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ads?.isEnabled || !containerRef.current) return;
    if (ads.customSnippet) {
      containerRef.current.innerHTML = ads.customSnippet;
      return;
    }
    if (ads.adsenseClientId && ads.adsenseSlotId) {
      const ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.dataset.adClient = ads.adsenseClientId;
      ins.dataset.adSlot = ads.adsenseSlotId;
      ins.dataset.adFormat = "auto";
      ins.dataset.fullWidthResponsive = "true";
      containerRef.current.appendChild(ins);

      const script = document.createElement("script");
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ads.adsenseClientId)}`;
      script.async = true;
      script.crossOrigin = "anonymous";
      containerRef.current.appendChild(script);
    }
  }, [ads]);

  if (!ads?.isEnabled) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg-elevated)] p-4">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
          Sponsored
        </p>
        <div ref={containerRef} className="min-h-[90px] w-full" />
      </div>
    </section>
  );
}