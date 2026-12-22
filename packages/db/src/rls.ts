import "./env.js";
import { serviceDb } from "./service-role.js";

export const TENANT_TABLES = [
  "VendorUser",
  "Customer",
  "Session",
  "PasswordResetToken",
  "StoreSetting",
  "Branch",
  "StaffBranchAssignment",
  "Category",
  "Product",
  "ProductImage",
  "ProductVariant",
  "Supplier",
  "StockLog",
  "BranchTransfer",
  "Order",
  "OrderItem",
  "Payment",
  "Booking",
  "DeliveryZone",
  "Table",
  "QueueTicket",
  "DailyClose",
  "Member",
  "Debt",
  "DebtLog",
  "Sheet",
  "SheetRow",
  "AuditLog",
  "Notification",
  "PushSubscription",
  "ReferralReward",
  "ReferralFlag",
  "StoreSubscription",
  "ManualDownload",
  "AiConversation",
  "AiQueueItem",
  "StoreReview",
] as const;

export async function enableRowLevelSecurity(): Promise<void> {
  for (const table of TENANT_TABLES) {
    await serviceDb.$executeRawUnsafe(
      `ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY;`,
    );
    await serviceDb.$executeRawUnsafe(
      `ALTER TABLE "${table}" FORCE ROW LEVEL SECURITY;`,
    );
    await serviceDb.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_policies
          WHERE schemaname = 'public'
            AND tablename = '${table}'
            AND policyname = '${table}_tenant_isolation'
        ) THEN
          DROP POLICY "${table}_tenant_isolation" ON "${table}";
        END IF;

        CREATE POLICY "${table}_tenant_isolation" ON "${table}"
          USING ("storeId" = current_setting('app.current_store_id', true)::uuid)
          WITH CHECK ("storeId" = current_setting('app.current_store_id', true)::uuid);
      END $$;
    `);
  }
}