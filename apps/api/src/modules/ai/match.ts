import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";
import { computeDeterministicEmbedding, vectorToSqlLiteral } from "./embed.js";

export interface AiMatchResult {
  matched: boolean;
  qaId?: string;
  question?: string;
  answer?: string;
  confidence?: number;
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
}

function jaccardSimilarity(a: string, b: string): number {
  const ta = tokenize(a);
  const tb = tokenize(b);
  if (ta.size === 0 || tb.size === 0) return 0;
  let intersection = 0;
  for (const w of ta) if (tb.has(w)) intersection++;
  const union = ta.size + tb.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Match approved Q&As using pgvector cosine distance when embeddings exist,
 * falling back to lexical Jaccard similarity. Below threshold -> queue for admin.
 */
export async function matchApprovedAnswer(params: {
  question: string;
  locale: string;
  businessType?: string;
  tier?: string;
  threshold?: number;
}): Promise<AiMatchResult> {
  if (!params.question || params.question.trim().length < 2) {
    throw new AppError(400, "EMPTY_QUESTION", "Question is required");
  }

  const threshold = params.threshold ?? Number(process.env.AI_MATCH_THRESHOLD ?? 0.35);

  const candidates = await serviceDb.aiQaEntry.findMany({
    where: {
      isApproved: true,
      isVerified: true,
      locale: params.locale,
    },
  });

  if (candidates.length === 0) return { matched: false };

  let best: { id: string; question: string; answer: string; score: number } | null = null;

  const queryVec = computeDeterministicEmbedding(params.question);
  const vecLiteral = vectorToSqlLiteral(queryVec);

  // 1. Try pgvector similarity first among candidates with embeddings
  try {
    const rows = await serviceDb.$queryRawUnsafe<
      Array<{ id: string; question: string; answer: string; distance: number }>
    >(
      `SELECT id, question, answer,
              (embedding <=> '${vecLiteral}'::vector) AS distance
       FROM "AiQaEntry"
       WHERE "isApproved" = true
         AND "isVerified" = true
         AND locale = $1
         AND embedding IS NOT NULL
       ORDER BY distance ASC
       LIMIT 5`,
      params.locale,
    );

    for (const row of rows) {
      const cand = candidates.find((c) => c.id === row.id);
      if (!cand) continue;
      if (
        cand.businessTypes.length > 0 &&
        params.businessType &&
        !cand.businessTypes.includes(params.businessType)
      ) {
        continue;
      }
      if (cand.tiers.length > 0 && params.tier && !cand.tiers.includes(params.tier)) {
        continue;
      }
      const cosineSim = 1 - Number(row.distance);
      const lexical = jaccardSimilarity(params.question, cand.question);
      const score = Math.max(cosineSim * 0.4 + lexical * 0.6, lexical);
      if (!best || score > best.score) {
        best = { id: cand.id, question: cand.question, answer: cand.answer, score };
      }
    }
  } catch {
    // pgvector path unavailable or embedding column empty; fall through to lexical
  }

  // 2. Lexical fallback over all candidates
  if (!best) {
    for (const c of candidates) {
      if (
        c.businessTypes.length > 0 &&
        params.businessType &&
        !c.businessTypes.includes(params.businessType)
      ) {
        continue;
      }
      if (c.tiers.length > 0 && params.tier && !c.tiers.includes(params.tier)) {
        continue;
      }
      const score = jaccardSimilarity(params.question, c.question);
      if (!best || score > best.score) {
        best = { id: c.id, question: c.question, answer: c.answer, score };
      }
    }
  }

  if (!best || best.score < threshold) {
    return { matched: false };
  }

  await serviceDb.aiQaEntry.update({
    where: { id: best.id },
    data: { usageCount: { increment: 1 } },
  });

  return {
    matched: true,
    qaId: best.id,
    question: best.question,
    answer: best.answer,
    confidence: Number(best.score.toFixed(3)),
  };
}
