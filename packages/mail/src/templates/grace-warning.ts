export interface GraceWarningTemplateInput {
  name: string;
  storeName: string;
  daysLeft: number;
  pricingUrl: string;
  isFinal: boolean;
  isTestMode: boolean;
}

export function graceWarningTemplate(input: GraceWarningTemplateInput): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = input.isFinal
    ? `Final notice: ${input.daysLeft} day(s) left on ${input.storeName}'s Premium trial`
    : `${input.daysLeft} days left on ${input.storeName}'s Premium trial`;

  const html = `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#F8FAF9;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0B130E;">
    ${
      input.isTestMode
        ? `<div style="background:#D4AF37;color:#0B130E;padding:8px 16px;font-weight:600;font-size:13px;text-align:center;">TEST MODE — EMAIL_MODE=test</div>`
        : ""
    }
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #D8E2DC;overflow:hidden;">
            <tr>
              <td style="background:#0A5C36;padding:24px 28px;color:#ffffff;">
                <div style="font-size:20px;font-weight:700;">Elaviko</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <p style="margin:0 0 12px;font-size:15px;">Hi ${escapeHtml(input.name)},</p>
                <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2A3B30;">
                  Your 30-day Premium trial for <strong>${escapeHtml(
                    input.storeName,
                  )}</strong> has <strong>${input.daysLeft} day(s)</strong> remaining.
                  ${
                    input.isFinal
                      ? "When it ends, your portal locks until you choose a plan. Your data stays frozen and exportable — never deleted."
                      : "Choose Free, Basic, Premium or Lifetime before it ends so your store keeps running without interruption."
                  }
                </p>
                <p style="margin:0 0 12px;">
                  <a href="${escapeHtml(
                    input.pricingUrl,
                  )}" style="display:inline-block;background:#0A5C36;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600;font-size:15px;">
                    Choose a plan
                  </a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background:#EEF3F0;font-size:12px;color:#445A4C;">
                Powered by Meridian smartOS · Elaviko
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  const text = [
    `Hi ${input.name},`,
    "",
    `Your Premium trial for ${input.storeName} has ${input.daysLeft} day(s) left.`,
    `Choose a plan: ${input.pricingUrl}`,
    "",
    "Powered by Meridian smartOS · Elaviko",
  ].join("\n");

  return { subject, html, text };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
