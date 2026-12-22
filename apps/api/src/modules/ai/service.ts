import type { TenantDb } from "@elaviko/db";
import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { matchApprovedAnswer } from "./match.js";
import { queueUnmatchedQuestion } from "./queue.js";

export async function askAi(
  tx: TenantDb,
  storeId: string,
  input: {
    question: string;
    locale: string;
    surface: "storefront" | "vendor" | "admin";
  },
) {
  const store = await serviceDb.store.findUnique({
    where: { id: storeId },
    select: { businessType: true, tierSlug: true },
  });
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Store not found");

  const result = await matchApprovedAnswer({
    question: input.question,
    locale: input.locale,
    businessType: store.businessType,
    tier: store.tierSlug,
  });

  if (!result.matched) {
    await queueUnmatchedQuestion({
      storeId,
      question: input.question,
      locale: input.locale,
      surface: input.surface,
    });
    await tx.aiConversation.create({
      data: {
        storeId,
        surface: input.surface,
        locale: input.locale,
        question: input.question,
        matchedQaId: null,
        confidence: null,
        answer: null,
      },
    });
    return {
      matched: false,
      answer: null,
      message:
        "I do not have a verified answer for that yet. Your question has been sent to the Elaviko team for review.",
    };
  }

  await tx.aiConversation.create({
    data: {
      storeId,
      surface: input.surface,
      locale: input.locale,
      question: input.question,
      matchedQaId: result.qaId ?? null,
      confidence: result.confidence ?? null,
      answer: result.answer ?? null,
    },
  });

  return {
    matched: true,
    answer: result.answer,
    confidence: result.confidence,
  };
}
