import type { TenantDb } from "@elaviko/db";
import {
  storeContactSchema,
  storeHoursSchema,
  storeSocialsSchema,
  manualPaymentStepsSchema,
  darajaConfigSchema,
  storeSettingsPatchSchema,
  type StoreContactInput,
  type StoreHoursInput,
  type StoreSocialsInput,
} from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export const DEFAULT_HOURS: StoreHoursInput = {
  timezone: "Africa/Nairobi",
  days: [
    { day: 0, open: null, close: null, closed: true },
    { day: 1, open: "08:00", close: "18:00", closed: false },
    { day: 2, open: "08:00", close: "18:00", closed: false },
    { day: 3, open: "08:00", close: "18:00", closed: false },
    { day: 4, open: "08:00", close: "18:00", closed: false },
    { day: 5, open: "08:00", close: "18:00", closed: false },
    { day: 6, open: "09:00", close: "14:00", closed: false },
  ],
};

export async function getSetting<T>(
  tx: TenantDb,
  storeId: string,
  key: string,
  fallback: T,
  parser?: { safeParse: (v: unknown) => { success: true; data: T } | { success: false } },
): Promise<T> {
  const row = await tx.storeSetting.findUnique({
    where: { storeId_key: { storeId, key } },
  });
  if (!row) return fallback;
  if (parser) {
    const parsed = parser.safeParse(row.value);
    return parsed.success ? parsed.data : fallback;
  }
  return row.value as T;
}

export async function upsertSetting(
  tx: TenantDb,
  storeId: string,
  key: string,
  value: unknown,
  updatedBy: string,
): Promise<void> {
  await tx.storeSetting.upsert({
    where: { storeId_key: { storeId, key } },
    update: { value: value as object, updatedBy },
    create: { storeId, key, value: value as object, updatedBy },
  });
}

export async function saveContact(tx: TenantDb, storeId: string, input: unknown, updatedBy: string): Promise<StoreContactInput> {
  const parsed = storeContactSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(400, "INVALID_CONTACT", "Invalid contact settings", parsed.error.flatten().fieldErrors);
  }
  await upsertSetting(tx, storeId, "contact", parsed.data, updatedBy);
  return parsed.data;
}

export async function saveHours(tx: TenantDb, storeId: string, input: unknown, updatedBy: string): Promise<StoreHoursInput> {
  const parsed = storeHoursSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(400, "INVALID_HOURS", "Invalid hours", parsed.error.flatten().fieldErrors);
  }
  await upsertSetting(tx, storeId, "hours", parsed.data, updatedBy);
  return parsed.data;
}

export async function saveSocials(tx: TenantDb, storeId: string, input: unknown, updatedBy: string): Promise<StoreSocialsInput> {
  const parsed = storeSocialsSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(400, "INVALID_SOCIALS", "Invalid social links", parsed.error.flatten().fieldErrors);
  }
  await upsertSetting(tx, storeId, "socials", parsed.data, updatedBy);
  return parsed.data;
}

export async function saveManualPayment(tx: TenantDb, storeId: string, input: unknown, updatedBy: string) {
  const parsed = manualPaymentStepsSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(400, "INVALID_MANUAL_PAYMENT", "Invalid manual payment instructions", parsed.error.flatten().fieldErrors);
  }
  await upsertSetting(tx, storeId, "manual_payment", parsed.data, updatedBy);
  return parsed.data;
}

export async function saveDarajaConfig(tx: TenantDb, storeId: string, input: unknown, updatedBy: string) {
  const parsed = darajaConfigSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(400, "INVALID_DARAJA", "Invalid Daraja configuration", parsed.error.flatten().fieldErrors);
  }
  await upsertSetting(tx, storeId, "daraja", parsed.data, updatedBy);
  return parsed.data;
}

export async function saveStoreProfile(tx: TenantDb, storeId: string, input: unknown, updatedBy: string) {
  const parsed = storeSettingsPatchSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(400, "INVALID_STORE", "Invalid store profile", parsed.error.flatten().fieldErrors);
  }
  const data = parsed.data;
  const updated = await tx.store.update({
    where: { id: storeId },
    data: {
      name: data.name,
      locationText: data.locationText,
      billingPhone: data.billingPhone,
    },
  });

  if (data.membershipEnabled !== undefined || data.membershipDiscountPercent !== undefined) {
    await upsertSetting(
      tx,
      storeId,
      "membership",
      {
        enabled: data.membershipEnabled ?? false,
        discountPercent: data.membershipDiscountPercent ?? 5,
      },
      updatedBy,
    );
  }

  if (data.deliveryEnabled !== undefined || data.deliveryFeeKes !== undefined) {
    await upsertSetting(
      tx,
      storeId,
      "delivery",
      {
        enabled: data.deliveryEnabled ?? false,
        feeKes: data.deliveryFeeKes ?? 0,
      },
      updatedBy,
    );
  }

  if (data.prepTimeMinutes !== undefined) {
    await upsertSetting(tx, storeId, "prep_time", { minutes: data.prepTimeMinutes }, updatedBy);
  }

  return updated;
}