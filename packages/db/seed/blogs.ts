import { serviceDb } from "../src/service-role.js";

const blogSeeds = [
  {
    slug: "how-kenyan-smes-sell-online-without-commission",
    title: "How Kenyan SMEs sell online without losing margin to commissions",
    excerpt: "Why zero-commission storefronts matter for local businesses.",
    tags: ["SME", "Kenya", "Sales"],
  },
  {
    slug: "mpesa-stk-push-explained-for-small-businesses",
    title: "M-Pesa STK push explained for small businesses",
    excerpt: "How STK push works and what you need before enabling it.",
    tags: ["M-Pesa", "Payments"],
  },
  {
    slug: "why-your-storefront-needs-a-qr-code",
    title: "Why your storefront needs a QR code",
    excerpt: "Tables, counters, flyers, and packaging — QR makes ordering instant.",
    tags: ["QR", "Marketing"],
  },
  {
    slug: "manage-debts-without-losing-friendships",
    title: "Manage customer debts without losing friendships",
    excerpt: "A simple, immutable log for credit sales and partial payments.",
    tags: ["Debts", "Records"],
  },
  {
    slug: "salon-booking-calendar-guide",
    title: "Salon booking calendar guide for Kenyan barbers and stylists",
    excerpt: "Walk-ins, providers, deposits, and no-shows handled cleanly.",
    tags: ["Salon", "Bookings"],
  },
  {
    slug: "restaurant-digital-menu-that-sells",
    title: "A restaurant digital menu that actually sells",
    excerpt: "Combos, prep times, sold-out flags, delivery zones, and table QR.",
    tags: ["Hotel", "Menu"],
  },
  {
    slug: "cosmetics-shades-variants-and-stock",
    title: "Cosmetics shades, variants, and stock without confusion",
    excerpt: "Track each shade and size with its own price, stock, and expiry batch.",
    tags: ["Cosmetics", "Stock"],
  },
  {
    slug: "retail-cashier-and-stock-take-basics",
    title: "Retail cashier and stock-take basics",
    excerpt: "How to run a fast cashier screen and a clean monthly stock-take.",
    tags: ["Retail", "Cashier"],
  },
  {
    slug: "offline-first-selling-in-low-network-areas",
    title: "Offline-first selling in low-network areas",
    excerpt: "What works offline, what queues, and what stays online-only.",
    tags: ["Offline", "PWA"],
  },
  {
    slug: "pricing-psychology-for-local-brands",
    title: "Pricing psychology for local brands",
    excerpt: "Simple presentation rules that increase average basket size.",
    tags: ["Pricing", "Growth"],
  },
  {
    slug: "customer-membership-that-actually-returns",
    title: "Customer membership that actually brings people back",
    excerpt: "Name-and-phone membership, discounts, and loyalty punch cards.",
    tags: ["Members", "Retention"],
  },
  {
    slug: "how-to-write-selling-captions-for-whatsapp",
    title: "How to write selling captions for WhatsApp",
    excerpt: "Short captions that pair perfectly with your Elaviko store link.",
    tags: ["WhatsApp", "Marketing"],
  },
  {
    slug: "daily-reports-every-owner-should-check",
    title: "Daily reports every owner should check",
    excerpt: "Sales by period, method, branch, staff, and top/slow items.",
    tags: ["Reports", "Operations"],
  },
  {
    slug: "referrals-grow-your-store-with-your-network",
    title: "Referrals: grow your store with your network",
    excerpt: "How milestone rewards work and how to share your referral code.",
    tags: ["Referrals", "Growth"],
  },
  {
    slug: "data-protection-act-what-small-stores-must-know",
    title: "Kenya Data Protection Act: what small stores must know",
    excerpt: "Simple customer data practices every store should follow.",
    tags: ["Privacy", "Kenya"],
  },
  {
    slug: "staff-roles-explained-owner-manager-cashier",
    title: "Staff roles explained: Owner, Manager, Cashier, Kitchen, Accountant",
    excerpt: "Who can do what — and how every money action is logged.",
    tags: ["Staff", "Security"],
  },
  {
    slug: "gift-cards-and-bundles-for-beauty-brands",
    title: "Gift cards and bundles for beauty brands",
    excerpt: "Raise average order value with bundles and prepaid gift cards.",
    tags: ["Cosmetics", "Sales"],
  },
  {
    slug: "delivery-zones-and-fees-without-chaos",
    title: "Delivery zones and fees without chaos",
    excerpt: "Set clear zones, fees, and prep times customers can trust.",
    tags: ["Delivery", "Operations"],
  },
  {
    slug: "bookkeeping-sheets-vs-excel",
    title: "Bookkeeping sheets vs Excel: why built-in wins",
    excerpt: "Typed columns, permanent storage, and branded exports.",
    tags: ["Sheets", "Records"],
  },
  {
    slug: "launching-your-storefront-in-one-afternoon",
    title: "Launching your storefront in one afternoon",
    excerpt: "A step-by-step launch checklist for first-time Elaviko vendors.",
    tags: ["Getting Started", "Launch"],
  },
];

function bodyFor(title: string, excerpt: string): string {
  return `# ${title}\n\n${excerpt}\n\n## Why this matters\nRunning a Kenyan or East African SME means juggling customers, M-Pesa, stock, staff, and records. Elaviko brings these together in one mobile-first, offline-capable PWA so you can sell, manage, and grow from your phone or laptop.\n\n## Practical checklist\n1. Set up your store profile and contact details.\n2. Add your products or services with clear prices and photos.\n3. Share your store link and QR code on WhatsApp, flyers, and at your counter.\n4. Record payments, debts, and members as they happen.\n5. Check your reports daily to see what sells and what does not.\n\n## Next step\nOpen your vendor portal and apply one thing from this guide today.`;
}

export async function seedBlogs(): Promise<void> {
  let created = 0;
  for (const post of blogSeeds) {
    const existing = await serviceDb.blogPost.findUnique({
      where: { slug: post.slug },
    });
    if (!existing) {
      await serviceDb.blogPost.create({
        data: {
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          contentMarkdown: bodyFor(post.title, post.excerpt),
          tags: post.tags,
          isPublished: true,
          isPlaceholder: true,
          seoTitle: `${post.title} | Elaviko`,
          seoDescription: post.excerpt,
          publishedAt: new Date(),
        },
      });
      created++;
    }
  }
  console.log(`[seed:blogs] Created ${created} blog posts (flagged placeholder)`);
}