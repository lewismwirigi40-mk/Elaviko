export interface WelcomeTemplateInput {
  name: string;
  storeName: string;
  storefrontUrl: string;
  portalUrl: string;
  isTestMode: boolean;
}

export function welcomeTemplate(input: WelcomeTemplateInput): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Welcome to Elaviko — ${input.storeName} is live`;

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
                <div style="font-size:13px;opacity:0.85;margin-top:4px;">Sell. Manage. Grow.</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <p style="margin:0 0 12px;font-size:15px;">Hi ${escapeHtml(input.name)},</p>
                <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2A3B30;">
                  Your store <strong>${escapeHtml(
                    input.storeName,
                  )}</strong> is ready on Elaviko. You have <strong>30 days of full Premium</strong> to set up, sell, and explore every feature.
                </p>
                <p style="margin:0 0 12px;">
                  <a href="${escapeHtml(
                    input.portalUrl,
                  )}" style="display:inline-block;background:#0A5C36;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600;font-size:15px;margin-right:8px;">
                    Open vendor portal
                  </a>
                  <a href="${escapeHtml(
                    input.storefrontUrl,
                  )}" style="display:inline-block;background:#EEF3F0;color:#0A5C36;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600;font-size:15px;">
                    View storefront
                  </a>
                </p>
                <p style="margin:16px 0 0;font-size:13px;line-height:1.55;color:#445A4C;">
                  Your store link:<br />
                  <span style="word-break:break-all;color:#0A5C36;">${escapeHtml(
                    input.storefrontUrl,
                  )}</span>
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
    `Your store ${input.storeName} is ready on Elaviko. You have 30 days of full Premium.`,
    `Vendor portal: ${input.portalUrl}`,
    `Storefront: ${input.storefrontUrl}`,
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
