"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { CopyLinkButton } from "@/components/storefront/CopyLinkButton";

export default function LinkSettingsPage() {
  const [slug, setSlug] = useState("");

  useEffect(() => {
    void api
      .get<{ ok: boolean; store: { slug: string } }>("/api/stores/me")
      .then((res) => setSlug(res.store.slug));
  }, []);

  const url =
    slug && typeof window !== "undefined"
      ? `${window.location.origin}/s/${slug}`
      : slug
        ? `/s/${slug}`
        : "";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Store link</h1>
      <p className="text-sm text-[var(--fg-muted)]">
        Share this link on WhatsApp, Instagram, flyers, and packaging. Customers order without downloading an app.
      </p>
      <Input label="Your storefront URL" readOnly value={url} />
      {url && <CopyLinkButton url={url} label="Copy storefront link" />}
    </div>
  );
}