"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/vendor/Sidebar";
import { Topbar } from "@/components/vendor/Topbar";
import { WsProvider } from "@/components/ws/WsProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { fetchMe, fetchBillingState, type VendorMe } from "@/lib/auth";
import { api } from "@/lib/api";

interface StoreMeta {
  slug: string;
  name: string;
  tierSlug: string;
  locked: boolean;
}

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<VendorMe | null>(null);
  const [storeMeta, setStoreMeta] = useState<StoreMeta | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function init() {
      const user = await fetchMe();
      if (!user) {
        router.replace("/login");
        return;
      }
      setMe(user);

      try {
        const [storeRes, billingRes] = await Promise.all([
          api.get<{ ok: boolean; store: { slug: string; name: string; tierSlug: string } }>(
            "/api/stores/me",
          ),
          fetchBillingState(),
        ]);
        setStoreMeta({
          slug: storeRes.store.slug,
          name: storeRes.store.name,
          tierSlug: storeRes.store.tierSlug,
          locked: billingRes.portalLocked,
        });
      } catch {
        // Non-fatal
      } finally {
        setChecking(false);
      }
    }
    void init();
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--fg-muted)]">
        Loading vendor portal...
      </div>
    );
  }

  if (!me) return null;

  return (
    <ToastProvider>
      <WsProvider storeId={me.storeId}>
        <div className="flex min-h-screen bg-[var(--bg)] text-[var(--fg)]">
          <Sidebar />
          <div className="flex flex-1 flex-col">
            <Topbar storeSlug={storeMeta?.slug} />
            <main className="flex-1 p-4 md:p-6">{children}</main>
          </div>
        </div>
      </WsProvider>
    </ToastProvider>
  );
}