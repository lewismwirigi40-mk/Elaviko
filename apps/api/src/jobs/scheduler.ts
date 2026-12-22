import { logger } from "../logger.js";
import { runGraceWarningJob } from "./grace-warnings.js";
import { runReferralRollupJob } from "./referral-rollup.js";
import { enforceBillingLocks } from "../modules/billing/lock.js";
import { exportAiConversationsForMonth } from "../modules/ai/export.js";
import { nairobiMonthKey } from "@elaviko/shared";
import { serviceDb } from "@elaviko/db";

let started = false;
let timer: NodeJS.Timeout | null = null;

export async function runDailyMaintenance(): Promise<void> {
  try {
    const grace = await runGraceWarningJob();
    const referrals = await runReferralRollupJob();
    const locks = await enforceBillingLocks();

    logger.info(
      { graceSent: grace.sent, referralsEvaluated: referrals.evaluated, locks },
      "[jobs] Daily maintenance complete",
    );
  } catch (err) {
    logger.error({ err }, "[jobs] Daily maintenance failed");
  }
}

export async function runMonthlyAiExport(): Promise<{ month: string; conversations: number; queue: number } | null> {
  try {
    const month = nairobiMonthKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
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
      "[jobs] Monthly AI export complete",
    );

    return {
      month,
      conversations: data.conversationsCount,
      queue: data.queueCount,
    };
  } catch (err) {
    logger.error({ err }, "[jobs] Monthly AI export failed");
    return null;
  }
}

export function startScheduler(): void {
  if (started) return;
  started = true;

  // Run once at boot (safe: idempotent) and every 6 hours
  setTimeout(() => {
    void runDailyMaintenance();
  }, 10_000);

  timer = setInterval(() => {
    void runDailyMaintenance();
  }, 6 * 60 * 60 * 1000);

  logger.info("[jobs] Scheduler started (6h interval)");
}

export function stopScheduler(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  started = false;
}
