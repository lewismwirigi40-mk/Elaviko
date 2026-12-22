import { config as loadEnv } from "dotenv";
loadEnv();

import argon2 from "argon2";
import { serviceDb } from "../src/service-role.js";
import { addDays } from "@elaviko/shared";

export async function seedAdmin(): Promise<void> {
  const email = (process.env.ADMIN_EMAIL ?? "admin@elaviko.local")
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMeNow!2025";
  const totpSecret = process.env.ADMIN_TOTP_SECRET ?? "";

  const existing = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
  });

  const now = new Date();
  const graceEnds = addDays(now, 3650);

  let companyStoreId: string;

  if (!existing) {
    const companyStore = await serviceDb.store.create({
      data: {
        slug: "meridian",
        name: "Meridian smartOS",
        businessType: "retail",
        tierSlug: "lifetime",
        isCompanyStore: true,
        isDirectoryListed: true,
        graceStartedAt: now,
        graceEndsAt: graceEnds,
        locationText: "Nairobi, Kenya",
        referralCode: "MERIDIAN-ROOT",
      },
    });
    companyStoreId = companyStore.id;
    console.log(`[seed:admin] Created company store 'meridian'`);
  } else {
    companyStoreId = existing.id;
    console.log(`[seed:admin] Company store exists (${existing.slug})`);
  }

  const existingUser = await serviceDb.vendorUser.findUnique({
    where: { email },
  });

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  if (!existingUser) {
    await serviceDb.vendorUser.create({
      data: {
        storeId: companyStoreId,
        email,
        name: "Platform Admin",
        role: "owner",
        passwordHash,
        emailVerifiedAt: now,
        pinHash: totpSecret ? await argon2.hash(totpSecret) : null,
      },
    });
    console.log(`[seed:admin] Created admin user ${email}`);
  } else {
    console.log(`[seed:admin] Admin user ${email} already exists`);
  }

  const existingSecurity = await serviceDb.adminSecurityConfig.findFirst({
    where: { adminEmail: email },
  });

  if (!existingSecurity) {
    await serviceDb.adminSecurityConfig.create({
      data: {
        adminEmail: email,
        adminPasswordHash: passwordHash,
        totpSecret: totpSecret || null,
        totpEnabled: Boolean(totpSecret),
        maxLoginAttempts: 5,
        lockoutMinutes: 15,
      },
    });
    console.log(`[seed:admin] Admin security config created`);
  }
}