import "../src/env.js";

import { seedAdmin } from "./admin.js";
import { seedSettings } from "./settings.js";
import { seedTiers } from "./tiers.js";
import { seedDictionaryEn } from "./dictionary-en.js";
import { seedSurveyV1 } from "./survey-v1.js";
import { seedManuals } from "./manuals.js";
import { seedAiQas } from "./ai-qas.js";
import { seedBlogs } from "./blogs.js";
import { seedTestimonials } from "./testimonials.js";
import { seedReviews } from "./reviews.js";
import { seedCompanyStore } from "./company-store.js";
import { serviceDb } from "../src/service-role.js";
import { enableRowLevelSecurity } from "../src/rls.js";

async function main() {
  console.log("── Elaviko seed starting ──");
  await seedAdmin();
  await seedSettings();
  await seedTiers();
  await seedDictionaryEn();
  await seedSurveyV1();
  await seedManuals();
  await seedAiQas();
  await seedBlogs();
  await seedTestimonials();
  await seedCompanyStore();
  await seedReviews();
  await enableRowLevelSecurity();
  console.log("── Elaviko seed complete ──");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await serviceDb.$disconnect();
  });