import { toMpesaMsisdn } from "./phone.js";

export interface StkPushInput {
  phone: string;
  amountKes: number;
  accountReference: string;
  description: string;
  callbackUrl: string;
  consumerKey: string;
  consumerSecret: string;
  shortcode: string;
  passkey: string;
  environment: "sandbox" | "production";
}

export interface StkPushResult {
  merchantRequestId: string;
  checkoutRequestId: string;
  responseCode: string;
  responseDescription: string;
  customerMessage: string;
}

function darajaBase(env: "sandbox" | "production"): string {
  return env === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
}

async function getAccessToken(
  consumerKey: string,
  consumerSecret: string,
  env: "sandbox" | "production",
): Promise<string> {
  const basic = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
  const res = await fetch(
    `${darajaBase(env)}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${basic}` } },
  );
  if (!res.ok) throw new Error(`Daraja OAuth failed: ${res.status}`);
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

function timestampNairobi(): string {
  const now = new Date(Date.now() + 3 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(
    now.getUTCDate(),
  )}${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}`;
}

export async function initiateStkPush(input: StkPushInput): Promise<StkPushResult> {
  const token = await getAccessToken(
    input.consumerKey,
    input.consumerSecret,
    input.environment,
  );
  const ts = timestampNairobi();
  const password = Buffer.from(
    `${input.shortcode}${input.passkey}${ts}`,
  ).toString("base64");
  const msisdn = toMpesaMsisdn(input.phone);

  const payload = {
    BusinessShortCode: input.shortcode,
    Password: password,
    Timestamp: ts,
    TransactionType: "CustomerPayBillOnline",
    Amount: input.amountKes,
    PartyA: msisdn,
    PartyB: input.shortcode,
    PhoneNumber: msisdn,
    CallBackURL: input.callbackUrl,
    AccountReference: input.accountReference.slice(0, 12),
    TransactionDesc: input.description.slice(0, 13),
  };

  const res = await fetch(
    `${darajaBase(input.environment)}/mpesa/stkpush/v1/processrequest`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const data = (await res.json()) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(`Daraja STK failed: ${res.status} ${JSON.stringify(data)}`);
  }

  return {
    merchantRequestId: String(data.MerchantRequestID ?? ""),
    checkoutRequestId: String(data.CheckoutRequestID ?? ""),
    responseCode: String(data.ResponseCode ?? ""),
    responseDescription: String(data.ResponseDescription ?? ""),
    customerMessage: String(data.CustomerMessage ?? ""),
  };
}

export function platformDarajaConfig() {
  return {
    consumerKey: process.env.MPESA_CONSUMER_KEY ?? "",
    consumerSecret: process.env.MPESA_CONSUMER_SECRET ?? "",
    shortcode: process.env.MPESA_SHORTCODE ?? "",
    passkey: process.env.MPESA_PASSKEY ?? "",
    callbackUrl: process.env.MPESA_CALLBACK_URL ?? "",
    environment: (process.env.MPESA_ENV ?? "sandbox") as "sandbox" | "production",
  };
}