import { createHash } from "node:crypto";

/**
 * Self-hosted deterministic fallback embedding (local feature hashing).
 * Produces a stable 1536-length float vector from text so pgvector
 * storage works now; when AI_EMBEDDING_MODEL is wired later, this function
 * can be swapped without changing callers.
 */
export const EMBEDDING_DIMENSIONS = 1536;

export function computeDeterministicEmbedding(text: string): number[] {
  const vec = new Array<number>(EMBEDDING_DIMENSIONS).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);

  if (tokens.length === 0) return vec;

  for (const token of tokens) {
    const hash = createHash("sha256").update(token).digest();
    const idx = hash.readUInt32BE(0) % EMBEDDING_DIMENSIONS;
    const sign = hash[4]! % 2 === 0 ? 1 : -1;
    vec[idx] = (vec[idx] ?? 0) + sign;
  }

  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

export function vectorToSqlLiteral(vec: number[]): string {
  return `[${vec.map((v) => v.toFixed(6)).join(",")}]`;
}
