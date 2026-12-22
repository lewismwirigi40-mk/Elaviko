import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { computeDeterministicEmbedding, vectorToSqlLiteral } from "./embed.js";

export async function queueUnmatchedQuestion(params: {
  storeId: string;
  question: string;
  locale: string;
  surface: string;
}) {
  return serviceDb.aiQueueItem.create({
    data: {
      storeId: params.storeId,
      question: params.question,
      locale: params.locale,
      surface: params.surface,
      status: "pending",
    },
  });
}

export async function answerQueueItem(params: {
  queueId: string;
  answer: string;
  category: string;
  businessTypes: string[];
  tiers: string[];
  locale: string;
  isMoneyOrPolicy: boolean;
  reuseForSimilar: boolean;
  actorId: string;
}) {
  const item = await serviceDb.aiQueueItem.findUnique({
    where: { id: params.queueId },
  });
  if (!item) throw new AppError(404, "QUEUE_ITEM_NOT_FOUND", "Queued AI question not found");

  await serviceDb.aiQueueItem.update({
    where: { id: item.id },
    data: {
      answer: params.answer,
      status: "answered",
      answeredBy: params.actorId,
      answeredAt: new Date(),
    },
  });

  if (params.reuseForSimilar) {
    const qa = await serviceDb.aiQaEntry.create({
      data: {
        question: item.question,
        answer: params.answer,
        category: params.category,
        businessTypes: params.businessTypes,
        tiers: params.tiers,
        locale: params.locale,
        isMoneyOrPolicy: params.isMoneyOrPolicy,
        isVerified: true,
        isApproved: true,
      },
    });

    const vec = computeDeterministicEmbedding(
      `${item.question} ${params.answer}`,
    );
    const literal = vectorToSqlLiteral(vec);
    await serviceDb.$executeRawUnsafe(
      `UPDATE "AiQaEntry" SET embedding = '${literal}'::vector WHERE id = $1`,
      qa.id,
    );
  }

  return { ok: true };
}

export async function listPendingQueue(
  _tx: TenantDb,
  _storeId: string,
  opts: { page?: number; pageSize?: number },
) {
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, opts.pageSize ?? 25));

  const [total, items] = await Promise.all([
    serviceDb.aiQueueItem.count({ where: { status: "pending" } }),
    serviceDb.aiQueueItem.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { items, page, pageSize, total };
}
