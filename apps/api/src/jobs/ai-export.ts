import { exportAiConversationsForMonth } from "../modules/ai/export.js";
import { nairobiMonthKey } from "@elaviko/shared";
import { serviceDb } from "@elaviko/db";
import { logger } from "../logger.js";

export async function runAiMonthlyExport(monthOverride?: string) {
  const month = monthOverride ?? nairobiMonthKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const data = await exportAiConversationsForMonth(month);

  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });

  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorType: "system",
        action: "job.ai_monthly_export",
        entityType: "AiConversation",
        entityId: company.id,
        after: {
          month,
          conversationsCount: data.conversationsCount,
          queueCount: data.queueCount,
        },
      },
    });
  }

  logger.info(
    { month, conversations: data.conversationsCount, queue: data.queueCount },
    "[jobs] AI monthly export completed",
  );

  return data;
}
