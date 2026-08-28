import crypto from "crypto";

// Toss Payments 정기결제(빌링) 서버 호출 헬퍼.
//
// TEST MODE: TOSS_SECRET_KEY / NEXT_PUBLIC_TOSS_CLIENT_KEY must be Toss's
// test keys (start with "test_sk_" / "test_ck_") — real money never moves.
// Before charging real users, replace both with live keys from a merchant
// account under the owner's business registration — see
// CUSTOMIZATION_GUIDE.md "결제(구독)" section.

const TOSS_API = "https://api.tosspayments.com/v1";

function authHeader(): string {
  const secretKey = process.env.TOSS_SECRET_KEY;
  if (!secretKey) throw new Error("TOSS_SECRET_KEY is not set.");
  return "Basic " + Buffer.from(`${secretKey}:`).toString("base64");
}

export function generateCustomerKey(): string {
  return "cust_" + crypto.randomBytes(16).toString("hex");
}

type TossBillingAuth = {
  billingKey: string;
  customerKey: string;
  card?: { company?: string; number?: string };
};

// Exchanges the authKey Toss redirects back with (after the user registers
// their card) for a reusable billingKey we can charge against later.
export async function issueBillingKey(authKey: string, customerKey: string): Promise<TossBillingAuth> {
  const res = await fetch(`${TOSS_API}/billing/authorizations/issue`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ authKey, customerKey }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Toss issueBillingKey failed: ${res.status} ${body}`);
  }
  return res.json();
}

export async function chargeBillingKey(params: {
  billingKey: string;
  customerKey: string;
  amount: number;
  orderId: string;
  orderName: string;
  customerEmail?: string;
}): Promise<{ status: string; totalAmount: number }> {
  const res = await fetch(`${TOSS_API}/billing/${params.billingKey}`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customerKey: params.customerKey,
      amount: params.amount,
      orderId: params.orderId,
      orderName: params.orderName,
      customerEmail: params.customerEmail,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Toss chargeBillingKey failed: ${res.status} ${body}`);
  }
  return res.json();
}

export const PRO_PLAN_PRICE_KRW = 3500;
