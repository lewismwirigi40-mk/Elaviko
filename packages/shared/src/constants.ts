export const APP_NAME = "Elaviko" as const;
export const APP_TAGLINE = "Sell. Manage. Grow." as const;
export const APP_ABOUT =
  "Enabling Local and Venture Businesses through Integrated Knowledge and Operations." as const;
export const APP_FOOTER = "Powered by Meridian smartOS" as const;

export const APP_TIMEZONE = "Africa/Nairobi" as const;

export const COLORS = {
  emerald: "#0A5C36",
  gold: "#D4AF37",
  dark: "#0B130E",
  light: "#F8FAF9",
} as const;

export const COMPANY_DEFAULTS = {
  whatsapp: "+254183087355",
  email: "meridiansmartos@gmail.com",
} as const;

export const PORTS = {
  web: 3688,
  api: 5688,
  postgres: 6799,
} as const;

export const BUSINESS_TYPES = ["salon", "hotel", "cosmetics", "retail"] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const TIER_SLUGS = ["free", "basic", "premium", "lifetime"] as const;
export type TierSlug = (typeof TIER_SLUGS)[number];

export const STAFF_ROLES = [
  "owner",
  "manager",
  "cashier",
  "kitchen",
  "accountant",
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ORDER_STATES = [
  "placed",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "paid",
  "closed",
  "cancelled",
] as const;
export type OrderState = (typeof ORDER_STATES)[number];

export const GRACE_PERIOD_DAYS = 30;
export const GRACE_WARNING_DAYS = [5, 2] as const;
export const STOREFRONT_PAUSE_DAYS_AFTER_GRACE = 7;

export const REFERRAL_MILESTONES = [
  { referrals: 3, freeMonths: 1 },
  { referrals: 10, freeMonths: 3 },
  { referrals: 25, freeMonths: 12 },
] as const;

export const REFERRED_FIRST_MONTH_DISCOUNT_PERCENT = 50;
export const EMAIL_VERIFICATION_TTL_MINUTES = 60;
export const RESET_TOKEN_TTL_MINUTES = 30;
export const SESSION_TTL_DAYS = 90;

export const TIER_SPEC = {
  free: {
    products: 10,
    imagesPerProduct: 1,
    orderHistoryDays: 7,
    sheets: 1,
    sheetRows: 50,
    staffTotal: 1,
    branches: 1,
    stk: false,
    membership: false,
    debts: false,
    fullReports: false,
    exports: false,
    ownBrandAndIcon: false,
    brandedQr: false,
    perType: {
      salon: { calendarDays: 7, providerScheduling: false, queue: false, deposits: false, commissions: false, loyalty: false },
      hotel: { menuItems: 20, tableQrs: 1, zones: 0, kitchenBoard: false, tableBookings: false, dailyClose: false, menuScheduling: false },
      cosmetics: { variants: false, stockLog: false, stockAlerts: false, reEngagement: false, expiry: false, giftCards: false },
      retail: { inventory: 10, suppliers: false, stockIn: false, cashier: false, stockTake: false, bulkPricing: false, branchTransfers: false },
    },
  },
  basic: {
    products: 100,
    imagesPerProduct: 5,
    orderHistoryDays: 30,
    sheets: 5,
    sheetRows: 1000,
    staffTotal: 4,
    branches: 2,
    stk: true,
    membership: true,
    debts: true,
    fullReports: true,
    exports: true,
    ownBrandAndIcon: false,
    brandedQr: false,
    perType: {
      salon: { calendarDays: 30, providerScheduling: true, queue: true, deposits: true, commissions: false, loyalty: false },
      hotel: { menuItems: 200, tableQrs: 10, zones: 3, kitchenBoard: true, tableBookings: true, dailyClose: true, menuScheduling: false },
      cosmetics: { variants: true, stockLog: true, stockAlerts: true, reEngagement: true, expiry: false, giftCards: false },
      retail: { inventory: 100, suppliers: true, stockIn: true, cashier: true, stockTake: false, bulkPricing: false, branchTransfers: false },
    },
  },
  premium: {
    products: null,
    imagesPerProduct: 10,
    orderHistoryDays: null,
    sheets: null,
    sheetRows: null,
    staffTotal: null,
    branches: null,
    stk: true,
    membership: true,
    debts: true,
    fullReports: true,
    exports: true,
    ownBrandAndIcon: true,
    brandedQr: true,
    perType: {
      salon: { calendarDays: null, providerScheduling: true, queue: true, deposits: true, commissions: true, loyalty: true },
      hotel: { menuItems: null, tableQrs: null, zones: null, kitchenBoard: true, tableBookings: true, dailyClose: true, menuScheduling: true },
      cosmetics: { variants: true, stockLog: true, stockAlerts: true, reEngagement: true, expiry: true, giftCards: true },
      retail: { inventory: null, suppliers: true, stockIn: true, cashier: true, stockTake: true, bulkPricing: true, branchTransfers: true },
    },
  },
  lifetime: {
    products: null,
    imagesPerProduct: 10,
    orderHistoryDays: null,
    sheets: null,
    sheetRows: null,
    staffTotal: null,
    branches: null,
    stk: true,
    membership: true,
    debts: true,
    fullReports: true,
    exports: true,
    ownBrandAndIcon: true,
    brandedQr: true,
    perType: {
      salon: { calendarDays: null, providerScheduling: true, queue: true, deposits: true, commissions: true, loyalty: true },
      hotel: { menuItems: null, tableQrs: null, zones: null, kitchenBoard: true, tableBookings: true, dailyClose: true, menuScheduling: true },
      cosmetics: { variants: true, stockLog: true, stockAlerts: true, reEngagement: true, expiry: true, giftCards: true },
      retail: { inventory: null, suppliers: true, stockIn: true, cashier: true, stockTake: true, bulkPricing: true, branchTransfers: true },
    },
  },
} as const;

export const DEFAULT_TIER_PRICES = {
  free: { monthlyKes: 0, annualKes: 0, lifetimeKes: null },
  basic: { monthlyKes: 499, annualKes: 4990, lifetimeKes: null },
  premium: { monthlyKes: 1199, annualKes: 11990, lifetimeKes: null },
  lifetime: { monthlyKes: 0, annualKes: 0, lifetimeKes: 49000 },
} as const;

export const PUBLIC_MANUAL_CHAPTERS = [
  "welcome",
  "login-and-safety",
  "store-setup",
  "products",
  "memberships",
  "checkout-and-daraja",
  "order-lifecycle",
  "debts",
  "sheets",
  "reports",
  "qr",
  "links-and-captions",
  "notifications",
  "ai",
  "billing",
  "data-and-privacy",
  "troubleshooting",
  "marketing-tips",
] as const;

export const BUSINESS_MANUAL_CHAPTERS = {
  salon: ["salon-calendar", "salon-queue-and-deposits", "salon-commissions-and-loyalty"],
  hotel: ["hotel-menu-and-zones", "hotel-tables-and-kitchen", "hotel-daily-close"],
  cosmetics: ["cosmetics-variants-and-stock", "cosmetics-expiry-and-gift-cards", "cosmetics-reengagement"],
  retail: ["retail-inventory-and-suppliers", "retail-cashier-and-stocktake", "retail-branches-and-bulk"],
} as const;
