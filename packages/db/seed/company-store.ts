import { serviceDb } from "../src/service-role.js";

export async function seedCompanyStore(): Promise<void> {
  const companyStore = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
  });

  if (!companyStore) {
    console.log("[seed:company-store] Company store not created yet; skipping");
    return;
  }

  const settings: Array<{ key: string; value: unknown }> = [
    {
      key: "branding",
      value: {
        primaryColor: "#0A5C36",
        accentColor: "#D4AF37",
        tagline: "Sell. Manage. Grow.",
        about:
                  about:
          "Official Elaviko Store — premium tools and digital guides for East African businesses. Powered by Meridian smartOS.",
      },
    },
    {
      key: "contact",
      value: {
        phone: "+254183087355",
        whatsappNumber: "+254183087355",
        email: "meridiansmartos@gmail.com",
        addressText: "Nairobi, Kenya",
      },
    },
    {
      key: "manual_payment",
      value: {
        enabled: true,
        instructions:
          "Send payment to M-Pesa number +254183087355 and email the confirmation code to meridiansmartos@gmail.com.",
      },
    },
    {
      key: "hours",
      value: {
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
      },
    },
  ];

  for (const s of settings) {
    await serviceDb.storeSetting.upsert({
      where: { storeId_key: { storeId: companyStore.id, key: s.key } },
      update: {},
      create: {
        storeId: companyStore.id,
        key: s.key,
        value: s.value as object,
      },
    });
  }

  console.log("[seed:company-store] Company store settings ready");
}