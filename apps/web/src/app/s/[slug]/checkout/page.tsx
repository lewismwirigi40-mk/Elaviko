"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { api, ApiClientError } from "@/lib/api";
import { CheckoutForm, type CheckoutStoreInfo } from "@/components/storefront/CheckoutForm";
import { StkPrompt } from "@/components/storefront/StkPrompt";
import { ManualPaymentInfo, type ManualPaymentInfoData } from "@/components/storefront/ManualPaymentInfo";
import type { CartItem } from "@/components/storefront/CartDrawer";

export default function CheckoutPage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = params.slug;
  const tableParam = searchParams.get("table");

  const [store, setStore] = useState<CheckoutStoreInfo | null>(null);
  const [manualInfo, setManualInfo] = useState<ManualPaymentInfoData | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [stkResult, setStkResult] = useState<{
    orderId: string;
    orderNumber: number;
    totalKes: number;
    customerMessage?: string;
  } | null>(null);
  const [manualResult, setManualResult] = useState<{
    orderNumber: number;
    totalKes: number;
  } | null>(null);

  useEffect(() => {
    void api
      .get<{
        ok: boolean;
        storefront: {
          slug: string;
          name: string;
          businessType: string;
          stkEnabled: boolean;
          manualPaymentEnabled: boolean;
          settings: Record<string, unknown>;
        };
      }>(`/api/storefront/${slug}`)
      .then((res) => {
        const s = res.storefront;
        setStore({
          slug: s.slug,
          name: s.name,
          businessType: s.businessType,
          stkEnabled: s.stkEnabled,
          manualPaymentEnabled: s.manualPaymentEnabled,
        });
        const mp = s.settings?.manual_payment as ManualPaymentInfoData | undefined;
        if (mp) setManualInfo(mp);
      });

    const raw = sessionStorage.getItem("elaviko_cart");
    if (raw) {
      try {
        setItems(JSON.parse(raw) as CartItem[]);
      } catch {
        setItems([]);
      }
    }
  }, [slug]);

  if (!store) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--fg-muted)]">
        Loading checkout...
      </div>
    );
  }

  if (items.length === 0 && !stkResult && !manualResult) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-[var(--fg-muted)]">
        Your cart is empty. Go back to the storefront to add items.
      </div>
    );
  }

  if (stkResult) {
    return (
      <div className="px-4 py-12">
        <StkPrompt
          orderId={stkResult.orderId}
          orderNumber={stkResult.orderNumber}
          amountKes={stkResult.totalKes}
          customerMessage={stkResult.customerMessage}
          onTrack={() => {
            window.location.href = `/s/${slug}/track/${stkResult.orderId}`;
          }}
        />
      </div>
    );
  }

  if (manualResult) {
    return (
      <div className="px-4 py-12">
        <ManualPaymentInfo
          orderNumber={manualResult.orderNumber}
          amountKes={manualResult.totalKes}
          info={manualInfo}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-extrabold text-[var(--fg)]">Checkout</h1>
      <CheckoutForm
        store={store}
        items={items}
        onSubmit={async (payload) => {
          try {
            const res = await api.post<{
              ok: boolean;
              order: { id: string; orderNumber: number; totalKes: number };
              payment?: {
                paymentId: string;
                checkoutRequestId: string;
                customerMessage?: string;
              } | null;
            }>(`/api/storefront/${slug}/checkout`, {
              ...payload,
              tableNumber: payload.tableNumber ?? (tableParam ? Number(tableParam) : null),
              items: items.map((i) => ({
                productId: i.productId,
                variantId: i.variantId ?? null,
                quantity: i.quantity,
              })),
            });

            sessionStorage.removeItem("elaviko_cart");

            if (payload.paymentMethod === "stk" && res.payment) {
              setStkResult({
                orderId: res.order.id,
                orderNumber: res.order.orderNumber,
                totalKes: res.order.totalKes,
                customerMessage: res.payment.customerMessage,
              });
            } else {
              setManualResult({
                orderNumber: res.order.orderNumber,
                totalKes: res.order.totalKes,
              });
            }
          } catch (err) {
            throw new Error(
              err instanceof ApiClientError ? err.message : "Checkout failed",
            );
          }
        }}
      />
    </div>
  );
}