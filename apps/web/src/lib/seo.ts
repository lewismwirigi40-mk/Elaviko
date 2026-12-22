export const SITE_URL =
  process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3688";

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
}) {
  const url = `${SITE_URL}${params.path ?? "/"}`;
  return {
    title: params.title,
    description: params.description,
    alternates: { canonical: url },
    robots: params.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: params.title,
      description: params.description,
      url,
      siteName: "Elaviko",
      locale: "en_KE",
      type: "website" as const,
      images: params.image ? [{ url: params.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image" as const,
      title: params.title,
      description: params.description,
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Elaviko",
    url: SITE_URL,
    slogan: "Sell. Manage. Grow.",
    description:
      "Multi-tenant SaaS PWA for SMEs in Kenya and East Africa. Zero commission, M-Pesa STK, offline-ready.",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+254183087355",
      contactType: "customer support",
      email: "meridiansmartos@gmail.com",
      areaServed: "KE",
    },
  };
}