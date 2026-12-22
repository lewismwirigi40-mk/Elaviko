"use client";

import { api } from "./api";

export interface VendorMe {
  id: string;
  email: string;
  name: string;
  role: string;
  storeId: string;
  isAdmin: boolean;
}

export async function fetchMe(): Promise<VendorMe | null> {
  try {
    const res = await api.get<{ ok: boolean; user: VendorMe }>("/api/auth/me");
    return res.user;
  } catch {
    return null;
  }
}

export async function loginVendor(email: string, password: string) {
  return api.post<{
    ok: boolean;
    store: { id: string; slug: string; name: string; businessType: string; tier: string };
    user: { id: string; email: string; name: string; role: string };
  }>("/api/auth/login", { email, password });
}

export async function logoutVendor() {
  return api.post<{ ok: boolean }>("/api/auth/logout");
}

export async function fetchBillingState() {
  return api.get<{
    ok: boolean;
    state: {
      tierSlug: string;
      graceEndsAt: string;
      daysLeft: number;
      locked: boolean;
      warning: boolean;
      storefrontPaused: boolean;
    };
    portalLocked: boolean;
  }>("/api/billing/state");
}