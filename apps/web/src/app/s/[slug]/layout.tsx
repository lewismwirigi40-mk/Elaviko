import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import { WhatsappButton } from "@/components/storefront/WhatsappButton";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";

export const dynamic = "force-dynamic";

interface StorefrontPayload {
  storefront: {
    id: string;
    slug: string;
    name: string;
    businessType: string;
    locationText: string | null;
    storefrontPaused: boolean;
    settings: Record<string, unknown>;
    categories: Array<{ id: string; name: string; slug: string }>;
    stkEnabled: boolean;
    manualPaymentEnabled: boolean;
  };
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  try {
    const res = await api.get<StorefrontPayload>(
      `/api/storefront/${params.slug}`,
    );
    const s = res.storefront;
    const branding = (s.settings?.branding ?? {}) as { tagline?: string; about?: string };
    return {
      title: `${s.name} — ${branding.tagline ?? "Order online"}`,
      description: branding.about ?? `Order online from ${s.name} via Elaviko.`,
    };
  } catch {
    return { title: "Storefront — Elaviko" };
  }
}

export default async function StorefrontLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { slug: string };
}) {
  let store;
  try {
    const res = await api.get<StorefrontPayload>(`/api/storefront/${params.slug}`);
    store = res.storefront;
  } catch {
    notFound();
  }

  const branding = (store.settings?.branding ?? {}) as {
    logoUrl?: string | null;
    tagline?: string;
    primaryColor?: string;
    accentColor?: string;
  };
  const contact = (store.settings?.contact ?? {}) as {
    phone?: string;
    whatsappNumber?: string;
  };
  const socials = (store.settings?.socials ?? {}) as {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    x?: string;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <StoreHeader
        slug={store.slug}
        name={store.name}
        logoUrl={branding.logoUrl}
        primaryColor={branding.primaryColor}
        tagline={branding.tagline}
      />
      {store.storefrontPaused && (
        <div className="bg-amber-500 px-4 py-2 text-center text-xs font-bold text-black">
          New orders are temporarily paused. Contact the business directly.
        </div>
      )}
      <main className="flex-1">{children}</main>
      <StoreFooter
        storeSlug={store.slug}
        storeName={store.name}
        locationText={store.locationText}
        phone={contact.phone}
        whatsappNumber={contact.whatsappNumber}
        socials={socials}
      />
      {contact.whatsappNumber && (
        <WhatsappButton phone={contact.whatsappNumber} storeName={store.name} />
      )}
      <InstallPrompt />
    </div>
  );
}