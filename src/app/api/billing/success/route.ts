import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
import { issueBillingKey, chargeBillingKey, PRO_PLAN_PRICE_KRW } from "@/lib/toss";

// Toss redirects the browser here (GET, same tab) after the user finishes
// registering a card in the billing-auth popup. TEST MODE: as long as
// TOSS_SECRET_KEY is a test key, this charges Toss's sandbox, not a real card.
export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.redirect(new URL("/login", req.url));

  const authKey = req.nextUrl.searchParams.get("authKey");
  const customerKey = req.nextUrl.searchParams.get("customerKey");
  if (!authKey || !customerKey) {
    return NextResponse.redirect(new URL("/dashboard/billing?error=1", req.url));
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const subscription = await prisma.subscription.findUnique({ where: { userId } });
  if (!user || !subscription || subscription.tossCustomerKey !== customerKey) {
    return NextResponse.redirect(new URL("/dashboard/billing?error=1", req.url));
  }

  try {
    const { billingKey } = await issueBillingKey(authKey, customerKey);

    await chargeBillingKey({
      billingKey,
      customerKey,
      amount: PRO_PLAN_PRICE_KRW,
      orderId: `order_${Date.now()}_${userId.slice(0, 8)}`,
      orderName: "응급의료 QR카드 Pro 구독 (월간)",
      customerEmail: user.email,
    });

    const periodEnd = new Date();
    periodEnd.setDate(periodEnd.getDate() + 30);

    await prisma.subscription.update({
      where: { userId },
      data: {
        plan: "pro",
        status: "active",
        tossBillingKey: billingKey,
        currentPeriodEnd: periodEnd,
      },
    });
  } catch (err) {
    console.error("[billing] Toss charge failed:", err);
    return NextResponse.redirect(new URL("/dashboard/billing?error=1", req.url));
  }

  return NextResponse.redirect(new URL("/dashboard/billing?success=1", req.url));
}
