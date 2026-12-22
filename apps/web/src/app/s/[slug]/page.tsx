"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { Hero } from "@/components/storefront/Hero";
import { HotelHero } from "@/components/storefront/HotelHero";
import { MembershipBanner } from "@/components/storefront/MembershipBanner";
import { CategoryNav } from "@/components/storefront/CategoryNav";
import { ProductCard, type StorefrontProduct } from "@/components/storefront/ProductCard";
import { CartDrawer, type CartItem } from "@/components/storefront/CartDrawer";

interface StorefrontInfo {
  slug: string;
  name: string;
  businessType: string;
  locationText: string | null;
  settings: Record<string, unknown>;
  categories: Array<{ id: string; name: string; slug: string }>;
}

interface ProductsResponse {
  items: StorefrontProduct[];
  total: number;
}

export default function StorefrontHomePage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = params.slug;

  const [store, setStore] = useState<StorefrontInfo | null>(null);
  const [products, setProducts] = useState<StorefrontProduct[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState<number | null>(null);

  useEffect(() => {
    const t = searchParams.get("table");
    if (t) setTableNumber(Number(t));
  }, [searchParams]);

  useEffect(() => {
    void api
      .get<{ ok: boolean; storefront: StorefrontInfo }>(`/api/storefront/${slug}`)
      .then((res) => setStore(res.storefront));
  }, [slug]);

  useEffect(() => {
    const qs = new URLSearchParams();
    if (activeCategory) qs.set("categorySlug", activeCategory);
    if (search.trim()) qs.set("search", search.trim());
    void api
      .get<{ ok: boolean } & ProductsResponse>(
        `/api/storefront/${slug}/products?${qs.toString()}`,
      )
      .then((res) => setProducts(res.items));
  }, [slug, activeCategory, search]);

  const branding = (store?.settings?.branding ?? {}) as {
    tagline?: string;
    about?: string;
    heroImageUrl?: string | null;
    primaryColor?: string;
    accentColor?: string;
  };
  const membership = (store?.settings?.membership ?? {}) as {
    enabled?: boolean;
    discountPercent?: number;
  };
  const hours = (store?.settings?.hours ?? {}) as {
    days?: Array<{ day: number; open: string | null; close: string | null; closed: boolean }>;
  };

  const locations = useMemo(() => {
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    if (!hours.days) return [];
    return hours.days.map((d) => ({
      name: dayNames[d.day] ?? `Day ${d.day}`,
      open: d.open,
      close: d.close,
      closed: d.closed,
    }));
  }, [hours]);

  const addToCart = (product: StorefrontProduct) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) => c.productId === product.id && c.variantId === null,
      );
      if (existing) {
        return prev.map((c) =>
          c.productId === product.id && c.variantId === null
            ? { ...c, quantity: c.quantity + 1 }
            : c,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: null,
          name: product.name,
          variantName: null,
          unitPriceKes: product.priceKes,
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  };

  if (!store) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[var(--fg-muted)]">
        Loading storefront...
      </div>
    );
  }

  return (
    <>
      {store.businessType === "hotel" ? (
        <HotelHero
          storeName={store.name}
          tagline={branding.tagline}
          about={branding.about}
          heroImageUrl={branding.heroImageUrl}
          primaryColor={branding.primaryColor}
          trustBadges={["Freshly prepared", "M-Pesa STK", "Dine-in · Pickup · Delivery"]}
          locations={locations}
        />
      ) : (
        <Hero
          storeName={store.name}
          tagline={branding.tagline}
          about={branding.about}
          heroImageUrl={branding.heroImageUrl}
          primaryColor={branding.primaryColor}
          accentColor={branding.accentColor}
        />
      )}

      {tableNumber && (
        <div className="mx-auto max-w-6xl px-4 pt-4">
          <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/10 px-4 py-2 text-sm font-semibold text-[var(--primary)]">
            Ordering for Table {tableNumber}
          </div>
        </div>
      )}

      <MembershipBanner
        enabled={Boolean(membership.enabled)}
        discountPercent={Number(membership.discountPercent ?? 5)}
        storeName={store.name}
      />

      <CategoryNav
        categories={store.categories}
        activeSlug={activeCategory}
        onSelect={setActiveCategory}
      />

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products or services..."
          className="h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none"
        />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              storeSlug={slug}
              product={p}
              onAdd={addToCart}
            />
          ))}
          {products.length === 0 && (
            <p className="col-span-full py-12 text-center text-sm text-[var(--fg-muted)]">
              No products found.
            </p>
          )}
        </div>
      </section>

      <div className="fixed bottom-5 left-5 z-30">
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-[var(--primary-fg)] shadow-soft"
        >
          Cart ({cart.reduce((s, c) => s + c.quantity, 0)})
        </button>
      </div>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQuantity={(productId, variantId, quantity) => {
          setCart((prev) =>
            prev.map((c) =>
              c.productId === productId && c.variantId === variantId
                ? { ...c, quantity }
                : c,
            ),
          );
        }}
        onCheckout={() => {
          sessionStorage.setItem("elaviko_cart", JSON.stringify(cart));
          window.location.href = `/s/${slug}/checkout${tableNumber ? `?table=${tableNumber}` : ""}`;
        }}
      />
    </>
  );
}