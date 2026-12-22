import { getMailConfig } from "./config.js";

export interface GuardedRecipient {
  original: string;
  effective: string;
  rewritten: boolean;
}

export function guardRecipient(to: string | string[]): GuardedRecipient[] {
  const cfg = getMailConfig();
  const list = Array.isArray(to) ? to : [to];

  return list.map((raw) => {
    const original = raw.trim();
    const lower = original.toLowerCase();

    if (cfg.mode === "live") {
      return { original, effective: original, rewritten: false };
    }

    if (cfg.allowlist.includes(lower)) {
      return { original, effective: original, rewritten: false };
    }

    return {
      original,
      effective: cfg.testFallback,
      rewritten: true,
    };
  });
}

export function isLiveMailMode(): boolean {
  return getMailConfig().mode === "live";
}