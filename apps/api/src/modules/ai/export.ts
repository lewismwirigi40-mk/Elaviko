import { serviceDb } from "@elaviko/db";
import { startOfNairobiDay, endOfNairobiDay } from "@elaviko/shared";

export async function exportAiConversationsForMonth(month: string) {
  // month format YYYY-MM
  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new Error("Month must be YYYY-MM");
  }
  const [y, m] = month.split("-").map(Number) as [number, number];
  const from = new Date(Date.UTC(y, m - 1, 1, -3, 0, 0));
  const to = new Date(Date.UTC(y, m, 1, -3, 0, 0) - 1);

  const conversations = await serviceDb.aiConversation.findMany({
    where: { createdAt: { gte: from, lte: to } },
    orderBy: { createdAt: "asc" },
  });

  const queueItems = await serviceDb.aiQueueItem.findMany({
    where: { createdAt: { gte: from, lte: to } },
    orderBy: { createdAt: "asc" },
  });

  return {
    month,
    from: from.toISOString(),
    to: to.toISOString(),
    generatedAt: new Date().toISOString(),
    conversationsCount: conversations.length,
    queueCount: queueItems.length,
    conversations,
    queueItems,
  };
}
