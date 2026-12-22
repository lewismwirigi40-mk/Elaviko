import nodemailer, { type Transporter } from "nodemailer";
import { getMailConfig } from "./config.js";
import { guardRecipient, type GuardedRecipient } from "./guard.js";

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;
  const cfg = getMailConfig();

  if (!cfg.gmailUser || !cfg.gmailAppPassword) {
    throw new Error(
      "Gmail SMTP credentials missing: set GMAIL_USER and GMAIL_APP_PASSWORD in .env",
    );
  }

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: cfg.gmailUser,
      pass: cfg.gmailAppPassword,
    },
  });

  return transporter;
}

export interface SendMailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SendMailResult {
  messageId: string;
  mode: "test" | "live";
  skipped?: boolean;
  recipients: GuardedRecipient[];
}

export async function sendMail(input: SendMailInput): Promise<SendMailResult> {
  const cfg = getMailConfig();
  const guarded = guardRecipient(input.to);
  const effectiveTo = Array.from(new Set(guarded.map((g) => g.effective)));
  const rewrittenCount = guarded.filter((g) => g.rewritten).length;

  if (rewrittenCount > 0) {
    console.warn(
      `[mail:${cfg.mode}] Rewrote ${rewrittenCount} recipient(s) to ${cfg.testFallback}`,
    );
  }

  const subject =
    cfg.mode === "test" && rewrittenCount > 0
      ? `[TEST → ${guarded.map((g) => g.original).join(", ")}] ${input.subject}`
      : input.subject;

  if (cfg.mode === "test" && (!cfg.gmailUser || !cfg.gmailAppPassword)) {
    console.warn(
      `[mail:test] GMAIL_APP_PASSWORD is empty. Skipped sending "${subject}" to ${effectiveTo.join(", ")}`,
    );
    return {
      messageId: "skipped-test-mode",
      mode: cfg.mode,
      skipped: true,
      recipients: guarded,
    };
  }

  const info = await getTransporter().sendMail({
    from: `"Elaviko" <${cfg.gmailUser}>`,
    to: effectiveTo.join(", "),
    subject,
    html: input.html,
    text: input.text,
    replyTo: input.replyTo ?? cfg.companyEmail,
  });

  return {
    messageId: info.messageId,
    mode: cfg.mode,
    recipients: guarded,
  };
}

export function resetMailTransport(): void {
  transporter = null;
}