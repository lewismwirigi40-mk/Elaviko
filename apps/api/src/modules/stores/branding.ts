import type { TenantDb } from "@elaviko/db";
import { storeBrandingSchema, type StoreBrandingInput } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export const DEFAULT_BRANDING: StoreBrandingInput = {
  logoUrl: null,
  heroImageUrl: null,
  primaryColor: "#0A5C36",
  accentColor: "#D4AF37",
  tagline: "Sell. Manage. Grow.",
  about: "",
};

export async function getBranding(tx: TenantDb, storeId: string): Promise<StoreBrandingInput> {
  const row = await tx.storeSetting.findUnique({
    where: { storeId_key: { storeId, key: "branding" } },
  });
  if (!row) return DEFAULT_BRANDING;

  const parsed = storeBrandingSchema.safeParse(row.value);
  return parsed.success ? parsed.data : DEFAULT_BRANDING;
}

export async function saveBranding(
  tx: TenantDb,
  storeId: string,
  input: unknown,
  updatedBy: string,
): Promise<StoreBrandingInput> {
  const parsed = storeBrandingSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(400, "INVALID_BRANDING", "Invalid branding fields", parsed.error.flatten().fieldErrors);
  }

  await tx.storeSetting.upsert({
    where: { storeId_key: { storeId, key: "branding" } },
    update: { value: parsed.data as object, updatedBy },
    create: { storeId, key: "branding", value: parsed.data as object, updatedBy },
  });

  return parsed.data;
}