import { NextResponse } from "next/server";
import { api } from "@/lib/api";

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } },
) {
  try {
    const manifest = await api.get<Record<string, unknown>>(
      `/api/storefront/${params.slug}/manifest`,
    );
    return NextResponse.json(manifest, {
      headers: { "Content-Type": "application/manifest+json" },
    });
  } catch {
    return NextResponse.json(
      {
        name: "Elaviko Storefront",
        short_name: "Elaviko",
        start_url: `/s/${params.slug}`,
        display: "standalone",
        background_color: "#F8FAF9",
        theme_color: "#0A5C36",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      { headers: { "Content-Type": "application/manifest+json" } },
    );
  }
}