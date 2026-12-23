import { config as loadEnv } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { APP_TIMEZONE } from "@elaviko/shared";

const __dirname = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(__dirname, "../../../.env") });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_TZ: z.string().default(APP_TIMEZONE),
    API_PORT: z.coerce.number().int().default(10000),
  WEB_PORT: z.coerce.number().int().default(3688),
  API_URL: z.string().url().default("http://localhost:5688"),
  WEB_URL: z.string().url().default("http://localhost:3688"),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(16),
  SESSION_TTL_DAYS: z.coerce.number().int().default(90),
  PIN_MAX_ATTEMPTS: z.coerce.number().int().default(5),
  RESET_TOKEN_TTL_MINUTES: z.coerce.number().int().default(30),
  EMAIL_MODE: z.enum(["test", "live"]).default("test"),
  EMAIL_TEST_FALLBACK: z.string().email().default("meridiansmartos@gmail.com"),
  EMAIL_TEST_ALLOWLIST: z.string().default("meridiansmartos@gmail.com"),
  GMAIL_USER: z.string().email(),
  GMAIL_APP_PASSWORD: z.string().default(""),
  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  STORAGE_LOCAL_DIR: z.string().default("./storage"),
  STORAGE_PUBLIC_BASE_URL: z.string().default("http://localhost:5688/uploads"),
  COMPANY_WHATSAPP: z.string().default("+254183087355"),
  COMPANY_EMAIL: z.string().email().default("meridiansmartos@gmail.com"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = {
  ...parsed.data,
  emailAllowlist: parsed.data.EMAIL_TEST_ALLOWLIST.split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
  isProd: parsed.data.NODE_ENV === "production",
  isTest: parsed.data.NODE_ENV === "test",
};

export type AppConfig = typeof config;