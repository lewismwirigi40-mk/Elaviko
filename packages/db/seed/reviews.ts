import { serviceDb } from "../src/service-role.js";

export async function seedReviews(): Promise<void> {
  const companyStore = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
  });

  if (!companyStore) {
    console.log("[seed:reviews] Company store not found yet; skipping reviews");
    return;
  }

  const existing = await serviceDb.storeReview.count({
    where: { storeId: companyStore.id },
  });
  if (existing > 0) {
    console.log(`[seed:reviews] ${existing} company-store reviews already exist`);
    return;
  }

  const seeds = [
    {
      customerName: "Grace K.",
      rating: 5,
      comment: "Clear pricing, zero commission, and the storefront looks premium on my phone.",
    },
    {
      customerName: "Dennis M.",
      rating: 5,
      comment: "Setup was quick and the M-Pesa STK flow worked smoothly once I added my Daraja keys.",
    },
    {
      customerName: "Mercy A.",
      rating: 4,
      comment: "Great offline handling in low-network areas. Reports export cleanly.",
    },
  ];

  for (const r of seeds) {
    await serviceDb.storeReview.create({
      data: {
        storeId: companyStore.id,
        customerName: r.customerName,
        rating: r.rating,
        comment: r.comment,
        isPublished: false,
        isPlaceholder: true,
      },
    });
  }

  console.log("[seed:reviews] Created 3 placeholder company-store reviews (hidden until approved)");
}