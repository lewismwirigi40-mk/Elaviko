import { serviceDb } from "../src/service-role.js";

const coreQas: Array<{
  question: string;
  answer: string;
  category: string;
  businessTypes: string[];
  tiers: string[];
  isMoneyOrPolicy: boolean;
}> = [
  {
    question: "How do I start selling on Elaviko?",
    answer:
      "Create your store from the register page, answer the short business survey, and you are taken to your vendor portal with 30 days of full Premium. Add products or services, share your store link, and start receiving orders.",
    category: "getting-started",
    businessTypes: [],
    tiers: ["free", "basic", "premium", "lifetime"],
    isMoneyOrPolicy: false,
  },
  {
    question: "Does Elaviko take a commission on my sales?",
    answer:
      "No. Elaviko takes zero commission on your sales. Customer payments go directly to your own M-Pesa Daraja shortcode when you enable your own credentials; the platform only charges your subscription.",
    category: "billing",
    businessTypes: [],
    tiers: ["free", "basic", "premium", "lifetime"],
    isMoneyOrPolicy: true,
  },
  {
    question: "How do I connect my M-Pesa Daraja account?",
    answer:
      "Go to Settings > Daraja in your vendor portal. Follow the guided wizard, paste your Consumer Key, Consumer Secret, Shortcode, Passkey, and callback URL from your Daraja portal, then save. Your storefront checkout will immediately offer M-Pesa STK push.",
    category: "payments",
    businessTypes: [],
    tiers: ["basic", "premium", "lifetime"],
    isMoneyOrPolicy: true,
  },
  {
    question: "What happens when my 30-day Premium trial ends?",
    answer:
      "At the end of the 30-day Premium trial you choose Free, Basic, Premium, or Lifetime. Until you choose, your vendor portal is locked behind pricing on the server. Your data is frozen and exportable, never deleted, and your storefront stays visible for 7 more days before new orders pause.",
    category: "billing",
    businessTypes: [],
    tiers: ["free", "basic", "premium", "lifetime"],
    isMoneyOrPolicy: true,
  },
  {
    question: "How does membership work for my customers?",
    answer:
      "Members are recorded by name and phone — no customer login is required. Add members from the Members page, give them your configured owner discount, track loyalty punches where enabled, and export the member list whenever you need it.",
    category: "members",
    businessTypes: [],
    tiers: ["basic", "premium", "lifetime"],
    isMoneyOrPolicy: false,
  },
  {
    question: "Can I use Elaviko offline?",
    answer:
      "Yes. Elaviko is an installable PWA. Cached catalog, store info, history, profile, static pages, downloaded manuals, and cached reports/sheets are available offline. Sheet rows, delivered marks, and product drafts queue and sync when you are back online. Login, checkout, payments, bookings, membership signup, AI chat, and all money actions require internet.",
    category: "offline",
    businessTypes: [],
    tiers: ["free", "basic", "premium", "lifetime"],
    isMoneyOrPolicy: false,
  },
  {
    question: "How do I upload product images from my phone?",
    answer:
      "Open Products, edit or create a product, and use the Image Uploader. You can pick from your phone gallery, drag and drop from a computer, or paste an image link. Image limits depend on your tier.",
    category: "products",
    businessTypes: [],
    tiers: ["free", "basic", "premium", "lifetime"],
    isMoneyOrPolicy: false,
  },
  {
    question: "How do referrals work?",
    answer:
      "Share your store referral code. Paying referrals count after the referred store finishes its grace period and makes a successful payment. Milestones: 3 referrals gives 1 month free, 10 brings total to 3 months, 25 brings total to 12 months. Lifetime count, each milestone once, and rewards are added days, never cash. Premium doubles referral free days.",
    category: "referrals",
    businessTypes: [],
    tiers: ["free", "basic", "premium", "lifetime"],
    isMoneyOrPolicy: true,
  },
  {
    question: "How do I record a debt and clear it later?",
    answer:
      "Open Debts, record customer name, phone, amount, optional due date, and note. Every clearing action is appended to an immutable debt log with aging. Partial payments update the remaining balance without erasing history.",
    category: "debts",
    businessTypes: [],
    tiers: ["basic", "premium", "lifetime"],
    isMoneyOrPolicy: true,
  },
  {
    question: "What is a bookkeeping sheet?",
    answer:
      "Sheets are custom tables with typed columns (text, number, currency, date, boolean, select) stored permanently in your store. Tier limits apply to sheet count and row count. You can export branded XLSX, CSV, or PDF at any time.",
    category: "sheets",
    businessTypes: [],
    tiers: ["free", "basic", "premium", "lifetime"],
    isMoneyOrPolicy: false,
  },
];

export async function seedAiQas(): Promise<void> {
  const existingCount = await serviceDb.aiQaEntry.count();
  if (existingCount > 0) {
    console.log(`[seed:ai] ${existingCount} AI QA entries already exist`);
    return;
  }

  for (const qa of coreQas) {
    await serviceDb.aiQaEntry.create({
      data: {
        question: qa.question,
        answer: qa.answer,
        category: qa.category,
        businessTypes: qa.businessTypes,
        tiers: qa.tiers,
        locale: "en",
        isMoneyOrPolicy: qa.isMoneyOrPolicy,
        isVerified: true,
        isApproved: true,
      },
    });
  }

  console.log(`[seed:ai] Seeded ${coreQas.length} core approved AI Q&As`);
}