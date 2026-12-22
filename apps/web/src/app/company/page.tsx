"use client";

import { useEffect, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import {
  DigitalProductCard,
  type CompanyDigitalProduct,
} from "@/components/company/DigitalProductCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export default function CompanyStorePage() {
  const [products, setProducts] = useState<CompanyDigitalProduct[]>([]);
  const [selected, setSelected] = useState<CompanyDigitalProduct | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState<"stk" | "manual">("manual");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api
      .get<{ ok: boolean; products: CompanyDigitalProduct[] }>("/api/company-store/products")
      .then((res) => setProducts(res.products));
  }, []);

  const checkout = async () => {
    if (!selected) return;
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ ok: boolean; message?: string }>(
        "/api/company-store/checkout",
        {
          productId: selected.id,
          customerName: name,
          customerPhone: phone,
          customerEmail: email,
          paymentMethod: method,
        },
      );
      setMessage(
        res.message ??
          "Order placed. Once payment is confirmed, your signed expiring download link will be issued.",
      );
      setSelected(null);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-[var(--fg)]">Digital guides &amp; tools</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Released by signed, expiring link after payment. No billing gate on the company store.
        </p>
      </div>

      {message && (
        <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          {message}
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {products.map((p) => (
          <DigitalProductCard key={p.id} product={p} onBuy={setSelected} />
        ))}
        {products.length === 0 && (
          <p className="col-span-full text-center text-sm text-[var(--fg-muted)]">
            No digital products are listed yet.
          </p>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Buy: ${selected.title}` : ""}
      >
        <div className="space-y-3">
          <Input label="Your name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="Email (for your download link)" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Select
            label="Payment method"
            value={method}
            onChange={(e) => setMethod(e.target.value as "stk" | "manual")}
            options={[
              { value: "manual", label: "Manual payment instructions" },
              { value: "stk", label: "M-Pesa STK push" },
            ]}
          />
          {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
          <Button className="w-full" loading={busy} onClick={() => void checkout()}>
            Place order
          </Button>
        </div>
      </Modal>
    </div>
  );
}