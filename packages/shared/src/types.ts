import type { BusinessType, OrderState, StaffRole, TierSlug } from "./constants.js";

export type ThemeMode = "light" | "dark" | "system";
export type Locale = "en" | "sw";

export interface StoreSummary {
  id: string;
  slug: string;
  name: string;
  businessType: BusinessType;
  tier: TierSlug;
  isCompanyStore: boolean;
}

export interface VendorSessionUser {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  storeId: string;
  store: StoreSummary;
}

export interface CustomerSessionUser {
  id: string;
  phone: string;
  name: string | null;
}

export interface AdminSessionUser {
  id: string;
  email: string;
  isAdmin: true;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface MoneyActionMeta {
  actorId: string;
  actorRole: StaffRole;
  storeId: string;
  action: string;
  before?: unknown;
  after?: unknown;
  reason?: string;
}

export interface OrderSummary {
  id: string;
  state: OrderState;
  totalKes: number;
  paid: boolean;
  createdAt: string;
  storeId: string;
}

export interface NotificationPayload {
  id: string;
  storeId: string | null;
  userId: string | null;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  createdAt: string;
  readAt: string | null;
}

export interface WsServerEvent {
  type: "notification" | "order_updated" | "booking_updated" | "kitchen_updated" | "broadcast" | "pong";
  payload: unknown;
  at: string;
}

export interface WsClientEvent {
  type: "ping" | "subscribe_store" | "unsubscribe_store";
  storeId?: string;
}
