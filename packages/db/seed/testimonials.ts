import { serviceDb } from "../src/service-role.js";

const testimonialSeeds = [
  {
    authorName: "Wanjiku M.",
    businessName: "Glow Studio",
    locationText: "Nairobi",
    quote:
      "Setting up took minutes. My customers order through my link and pay with M-Pesa without me chasing screenshots.",
  },
  {
    authorName: "Brian O.",
    businessName: "Sharp Cuts Barber",
    locationText: "Kisumu",
    quote:
      "The booking calendar and walk-in queue changed how we run the shop. No more double bookings.",
  },
  {
    authorName: "Amina H.",
    businessName: "Zuri Beauty",
    locationText: "Mombasa",
    quote:
      "Tracking shades, sizes, and stock in one place saved us from overselling our best sellers.",
  },
  {
    authorName: "Peter K.",
    businessName: "Mama Mboga Fresh",
    locationText: "Nakuru",
    quote:
      "The cashier screen is fast, and the daily reports show me exactly what sold and what is slow.",
  },
  {
    authorName: "Faith N.",
    businessName: "The Terrace Kitchen",
    locationText: "Nairobi",
    quote:
      "Our digital menu with table QR codes made dine-in ordering smoother, and the kitchen board keeps everyone in sync.",
  },
  {
    authorName: "Samuel W.",
    businessName: "Rift Wholesalers",
    locationText: "Eldoret",
    quote:
      "Branches, stock transfers, and supplier records are finally under one roof. The offline mode helps on low-network days.",
  },
];

export async function seedTestimonials(): Promise<void> {
  const existing = await serviceDb.testimonial.count();
  if (existing > 0) {
    console.log(`[seed:testimonials] ${existing} testimonials already exist`);
    return;
  }

  for (const t of testimonialSeeds) {
    await serviceDb.testimonial.create({
      data: {
        authorName: t.authorName,
        businessName: t.businessName,
        locationText: t.locationText,
        quote: t.quote,
        rating: 5,
        isPublished: false,
        isPlaceholder: true,
      },
    });
  }

  console.log(
    `[seed:testimonials] Created ${testimonialSeeds.length} placeholder testimonials (hidden until replaced/published by admin)`,
  );
}