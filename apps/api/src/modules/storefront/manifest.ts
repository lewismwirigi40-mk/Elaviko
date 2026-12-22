import { serviceDb } from "@elaviko/db";

export async function buildStoreManifest(slug: string) {
  const store = await serviceDb.store.findUnique({
    where: { slug },
    include: { settings: { where: { key: "branding" } } },
  });

  const branding = (store?.settings[0]?.value ?? {}) as {
    primaryColor?: string;
    logoUrl?: string | null;
  };

  const name = store?.name ?? "Elaviko Store";
  const shortName = name.length > 12 ? `${name.slice(0, 12)}…` : name;

  return {
    name,
    short_name: shortName,
    start_url: `/s/${slug}`,
    scope: `/s/${slug}`,
    display: "standalone",
    background_color: "#F8FAF9",
    theme_color: branding.primaryColor ?? "#0A5C36",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
