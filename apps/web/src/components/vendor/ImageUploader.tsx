"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export interface ImageUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxImages?: number;
}

export function ImageUploader({ value, onChange, maxImages = 10 }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const uploadFile = async (file: File) => {
    setError(null);
    if (value.length >= maxImages) {
      setError(`Maximum ${maxImages} image(s) allowed.`);
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5688"}/api/uploads/image`,
        {
          method: "POST",
          credentials: "include",
          body: form,
        },
      );
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: { message?: string } };
      if (!res.ok || !data.url) {
        throw new Error(data.error?.message ?? "Upload failed");
      }
      onChange([...value, data.url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addLink = () => {
    setError(null);
    if (!/^https?:\/\//.test(linkUrl)) {
      setError("Enter a valid image URL starting with http:// or https://");
      return;
    }
    if (value.length >= maxImages) {
      setError(`Maximum ${maxImages} image(s) allowed.`);
      return;
    }
    onChange([...value, linkUrl.trim()]);
    setLinkUrl("");
  };

  const remove = (url: string) => onChange(value.filter((u) => u !== url));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {value.map((url) => (
          <div key={url} className="group relative h-20 w-20 overflow-hidden rounded-xl border border-[var(--border)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => remove(url)}
              className="absolute right-1 top-1 rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--bg-subtle)]">
          {uploading ? "Uploading..." : "Upload from phone / computer"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void uploadFile(f);
              e.target.value = "";
            }}
          />
        </label>

        <div className="flex flex-1 gap-2">
          <Input
            placeholder="Or paste image link (https://...)"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
          />
          <Button type="button" variant="secondary" onClick={addLink}>
            Add link
          </Button>
        </div>
      </div>
      <p className="text-xs text-[var(--fg-muted)]">
        {value.length}/{maxImages} image(s). Upload from phone or computer, or paste a direct link.
      </p>
      {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
    </div>
  );
}