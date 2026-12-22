import { config as loadEnv } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootEnvPath = resolve(__dirname, "../../../.env");
loadEnv({ path: rootEnvPath });

// Also load cwd .env if present (used by Prisma CLI when run from packages/db)
loadEnv();