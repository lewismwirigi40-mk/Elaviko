import { config as loadEnv } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// 1. Package-level .env (Neon or local) takes priority
loadEnv({ path: resolve(__dirname, "../.env") });

// 2. Root .env as fallback (local dev default)
loadEnv({ path: resolve(__dirname, "../../../.env") });

// 3. cwd .env as last fallback
loadEnv();