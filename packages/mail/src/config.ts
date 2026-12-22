import { config as loadEnv } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(__dirname, "../../../.env") });

export interface MailConfig {
  mode: "test" | "live";
  gmailUser: string;
  gmailAppPassword: string;
  testFallback: string;
  allowlist: string[];
  companyEmail: string;
}

export function getMailConfig(): MailConfig {
  const mode = (process.env.EMAIL_MODE ?? "test") === "live" ? "live" : "test";
  const gmailUser = process.env.GMAIL_USER ?? "";
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD ?? "";
  const testFallback =
    process.env.EMAIL_TEST_FALLBACK ?? "meridiansmartos@gmail.com";
  const allowlist = (process.env.EMAIL_TEST_ALLOWLIST ?? testFallback)
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const companyEmail =
    process.env.COMPANY_EMAIL ?? "meridiansmartos@gmail.com";

  return {
    mode,
    gmailUser,
    gmailAppPassword,
    testFallback,
    allowlist,
    companyEmail,
  };
}