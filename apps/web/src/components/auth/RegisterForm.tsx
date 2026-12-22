"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    businessName: "",
    businessType: "retail",
    locationText: "",
    billingPhone: "",
    referralCode: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (k: keyof typeof form, v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post("/api/auth/register", {
        ...form,
        referralCode: form.referralCode.trim() || undefined,
      });
      router.push("/vendor");
    } catch (err) {
      if (err instanceof ApiClientError) setError(err.message);
      else setError("Could not create your store. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3.5">
      <Input
        label="Your name"
        required
        value={form.name}
        onChange={(e) => update("name", e.target.value)}
        placeholder="Jane Wanjiku"
      />
      <Input
        label="Email address"
        type="email"
        required
        value={form.email}
        onChange={(e) => update("email", e.target.value)}
        placeholder="you@business.co.ke"
      />
      <Input
        label="Password"
        type="password"
        required
        minLength={8}
        value={form.password}
        onChange={(e) => update("password", e.target.value)}
        placeholder="At least 8 characters"
      />
      <Input
        label="Business name"
        required
        value={form.businessName}
        onChange={(e) => update("businessName", e.target.value)}
        placeholder="Glow Studio"
      />
      <Select
        label="Business type"
        value={form.businessType}
        onChange={(e) => update("businessType", e.target.value)}
        options={[
          { value: "salon", label: "Salon / Barber" },
          { value: "hotel", label: "Hotel / Restaurant / Catering" },
          { value: "cosmetics", label: "Cosmetics / Beauty" },
          { value: "retail", label: "Retail / Wholesale" },
        ]}
      />
      <Input
        label="Location"
        required
        value={form.locationText}
        onChange={(e) => update("locationText", e.target.value)}
        placeholder="Nairobi"
      />
      <Input
        label="M-Pesa billing phone"
        required
        value={form.billingPhone}
        onChange={(e) => update("billingPhone", e.target.value)}
        placeholder="0712345678"
      />
      <Input
        label="Referral code (optional)"
        value={form.referralCode}
        onChange={(e) => update("referralCode", e.target.value)}
        placeholder="ELV-XXXXXX"
      />
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" loading={loading}>
        Create store with 30 days Premium free
      </Button>
      <p className="text-center text-xs text-[var(--fg-muted)]">
        Already have an account?{" "}
        <Link href="/login" className="text-[var(--primary)] hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}