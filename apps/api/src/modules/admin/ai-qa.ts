import { serviceDb } from "@elaviko/db";
import { createAiQaSchema, answerQueuedAiSchema } from "@elaviko/shared";
import { answerQueueItem, listPendingQueue } from "../ai/queue.js";
import { computeDeterministicEmbedding, vectorToSqlLiteral } from "../ai/embed.js";
import { AppError } from "../../plugins/error.js";

export async function listAiQas(query: { page?: number; pageSize?: number }) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));

  const [total, items] = await Promise.all([
    serviceDb.aiQaEntry.count(),
    serviceDb.aiQaEntry.findMany({
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { items, page, pageSize, total };
}

export async function createAdminAiQa(input: unknown, actorId: string) {
  const body = createAiQaSchema.parse(input);

  const qa = await serviceDb.aiQaEntry.create({
    data: {
      question: body.question,
      answer: body.answer,
      category: body.category,
      businessTypes: body.businessTypes,
      tiers: body.tiers,
      locale: body.locale,
      isMoneyOrPolicy: body.isMoneyOrPolicy,
      isVerified: body.isVerified,
      isApproved: body.isApproved,
    },
  });

  const vec = computeDeterministicEmbedding(`${body.question} ${body.answer}`);
  const literal = vectorToSqlLiteral(vec);

  await serviceDb.$executeRawUnsafe(
    `UPDATE "AiQaEntry" SET embedding = '${literal}'::vector WHERE id = $1`,
    qa.id,
  );

  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });

  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorId,
        actorType: "admin",
        action: "admin.ai_qa.create",
        entityType: "AiQaEntry",
        entityId: qa.id,
        after: { question: qa.question, category: qa.category },
      },
    });
  }

  return qa;
}

export async function adminAnswerQueuedAi(input: unknown, actorId: string) {
  const body = answerQueuedAiSchema.parse(input);
  return answerQueueItem({
    queueId: body.queueId,
    answer: body.answer,
    category: body.category,
    businessTypes: body.businessTypes,
    tiers: body.tiers,
    locale: body.locale,
    isMoneyOrPolicy: body.isMoneyOrPolicy,
    reuseForSimilar: body.reuseForSimilar,
    actorId,
  });
}

export async function adminPendingAiQueue(page = 1, pageSize = 25) {
  return listPendingQueue(undefined as never, "", { page, pageSize });
}

export async function verifyAndApproveAiQa(qaId: string, actorId: string) {
  const qa = await serviceDb.aiQaEntry.findUnique({ where: { id: qaId } });
  if (!qa) throw new AppError(404, "AI_QA_NOT_FOUND", "AI Q&A entry not found");

  const updated = await serviceDb.aiQaEntry.update({
    where: { id: qaId },
    data: { isVerified: true, isApproved: true },
  });

  const vec = computeDeterministicEmbedding(`${qa.question} ${qa.answer}`);
  await serviceDb.$executeRawUnsafe(
    `UPDATE "AiQaEntry" SET embedding = '${vectorToSqlLiteral(vec)}'::vector WHERE id = $1`,
    qaId,
  );

  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });

  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorId,
        actorType: "admin",
        action: "admin.ai_qa.approve",
        entityType: "AiQaEntry",
        entityId: qaId,
      },
    });
  }

  return updated;
}
