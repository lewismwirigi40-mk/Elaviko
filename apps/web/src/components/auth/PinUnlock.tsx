"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";

function getDeviceId(): string {
  if (typeof window === "undefined") return "server";
  let id = localStorage.getItem("elaviko_device_id");
  if (!id) {
    id = `dev-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
    localStorage.setItem("elaviko_device_id", id);
  }
  return id;
}

export function PinUnlock() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post("/api/auth/pin/unlock", { pin, deviceId: getDeviceId() });
      router.push("/vendor");
    } catch (err) {
      if (err instanceof ApiClientError) setError(err.message);
      else setError("Unlock failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label="PIN"
        type="password"
        inputMode="numeric"
        required
        minLength={4}
        maxLength={6}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
        placeholder="4–6 digits"
      />
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" loading={loading}>
        Unlock
      </Button>
    </form>
  );
}