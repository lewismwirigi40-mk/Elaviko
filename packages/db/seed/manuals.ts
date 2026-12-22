import { serviceDb } from "../src/service-role.js";
import { PUBLIC_MANUAL_CHAPTERS, BUSINESS_MANUAL_CHAPTERS } from "@elaviko/shared";

const publicTitles: Record<string, string> = {
  welcome: "Welcome to Elaviko",
  "login-and-safety": "Login and safety",
  "store-setup": "Store setup",
  products: "Products and services",
  memberships: "Memberships",
  "checkout-and-daraja": "Checkout and Daraja setup",
  "order-lifecycle": "Order lifecycle",
  debts: "Debts",
  sheets: "Bookkeeping sheets",
  reports: "Reports",
  qr: "QR codes",
  "links-and-captions": "Links and selling captions",
  notifications: "Notifications",
  ai: "AI Assistant",
  billing: "Billing",
  "data-and-privacy": "Data and privacy",
  troubleshooting: "Troubleshooting",
  "marketing-tips": "Marketing tips",
};

function bodyFor(title: string): string {
  return `# ${title}\n\nThis chapter explains everything you need to know about ${title.toLowerCase()} on Elaviko.\n\n## Quick steps\n1. Open the relevant section in your vendor portal.\n2. Follow the on-screen form and save.\n3. Check the storefront to confirm the change.\n\n## Need help?\nUse the WhatsApp support button or AI Assistant in your portal.`;
}

export async function seedManuals(): Promise<void> {
  let created = 0;

  for (const chapterKey of PUBLIC_MANUAL_CHAPTERS) {
    const slug = `general-${chapterKey}`;
    const title = publicTitles[chapterKey] ?? chapterKey;
    const existing = await serviceDb.manual.findUnique({ where: { slug } });
    if (!existing) {
      await serviceDb.manual.create({
        data: {
          slug,
          title,
          chapterKey,
          version: "1.0.0",
          summary: `${title} guide for all Elaviko stores`,
          contentMarkdown: bodyFor(title),
          scope: { businessTypes: [], tiers: ["free", "basic", "premium", "lifetime"], locale: "en" },
          extraLinks: [],
          isPublished: true,
          publishedAt: new Date(),
        },
      });
      created++;
    }
  }

  for (const [type, chapters] of Object.entries(BUSINESS_MANUAL_CHAPTERS)) {
    for (const chapterKey of chapters) {
      const slug = `${type}-${chapterKey}`;
      const title = `${type.toUpperCase()} — ${chapterKey.replace(/-/g, " ")}`;
      const existing = await serviceDb.manual.findUnique({ where: { slug } });
      if (!existing) {
        await serviceDb.manual.create({
          data: {
            slug,
            title,
            chapterKey,
            version: "1.0.0",
            summary: `${type} guide: ${chapterKey}`,
            contentMarkdown: bodyFor(title),
            scope: { businessTypes: [type], tiers: ["free", "basic", "premium", "lifetime"], locale: "en" },
            extraLinks: [],
            isPublished: true,
            publishedAt: new Date(),
          },
        });
        created++;
      }
    }
  }

  console.log(`[seed:manuals] Created ${created} manual chapters`);
}