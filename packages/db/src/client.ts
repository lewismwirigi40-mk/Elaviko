import "./env.js";
import { PrismaClient, Prisma } from "@prisma/client";
import { serviceDb } from "./service-role.js";

export type TenantDb = Prisma.TransactionClient;

export async function withStoreContext<T>(
  storeId: string,
  fn: (tx: TenantDb) => Promise<T>,
): Promise<T> {
  if (!storeId || typeof storeId !== "string") {
    throw new Error("withStoreContext requires a valid storeId");
  }
  const safe = storeId.replace(/'/g, "");

  return serviceDb.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(
      `SELECT set_config('app.current_store_id', '${safe}', true)`,
    );
    return fn(tx);
  });
}

export { serviceDb, Prisma };