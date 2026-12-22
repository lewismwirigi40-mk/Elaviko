import { serviceDb } from "@elaviko/db";
import { addDays, GRACE_PERIOD_DAYS } from "@elaviko/shared";
import { hashPassword, verifyPassword } from "../../lib/argon.js";
import { ensureUniqueSlug } from "../../lib/slug.js";
import { generateReferralCode } from "../../lib/ids.js";
import { normalizeKenyanPhone, isValidKenyanPhone } from "../../lib/phone.js";
import { AppError } from "../../plugins/error.js";

export interface RegisterVendorData {
  name: string;
  email: string;
  password: string;
  businessName: string;
  businessType: "salon" | "hotel" | "cosmetics" | "retail";
  locationText: string;
  billingPhone: string;
  referralCode?: string;
}

export async function registerVendor(data: RegisterVendorData) {
  const email = data.email.trim().toLowerCase();
  const existing = await serviceDb.vendorUser.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "EMAIL_IN_USE", "An account with this email already exists");
  }

  if (!isValidKenyanPhone(data.billingPhone)) {
    throw new AppError(400, "INVALID_PHONE", "Enter a valid Kenyan phone number");
  }

  const slug = await ensureUniqueSlug(data.businessName, async (candidate) => {
    const found = await serviceDb.store.findUnique({ where: { slug: candidate } });
    return Boolean(found);
  });

  const now = new Date();
  const graceEndsAt = addDays(now, GRACE_PERIOD_DAYS);
  const passwordHash = await hashPassword(data.password);
  const referralCode = generateReferralCode();

  let referredByStoreId: string | null = null;
  if (data.referralCode) {
    const referrer = await serviceDb.store.findUnique({
      where: { referralCode: data.referralCode.trim().toUpperCase() },
    });
    if (referrer) referredByStoreId = referrer.id;
  }

  const store = await serviceDb.store.create({
    data: {
      slug,
      name: data.businessName.trim(),
      businessType: data.businessType,
      tierSlug: "premium",
      graceStartedAt: now,
      graceEndsAt,
      locationText: data.locationText.trim(),
      billingPhone: normalizeKenyanPhone(data.billingPhone),
      referralCode,
      referredByStoreId,
    },
  });

  const user = await serviceDb.vendorUser.create({
    data: {
      storeId: store.id,
      email,
      name: data.name.trim(),
      role: "owner",
      passwordHash,
      emailVerifiedAt: now,
      lastLoginAt: now,
    },
  });

  await serviceDb.branch.create({
    data: {
      storeId: store.id,
      name: "Main Branch",
      locationText: store.locationText,
      phone: store.billingPhone,
      isPrimary: true,
    },
  });

  return { store, user };
}

export async function loginVendor(emailRaw: string, password: string) {
  const email = emailRaw.trim().toLowerCase();
  const user = await serviceDb.vendorUser.findUnique({
    where: { email },
    include: { store: true },
  });

  if (!user || !user.isActive) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const ok = await verifyPassword(user.passwordHash, password);
  if (!ok) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  await serviceDb.vendorUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return user;
}