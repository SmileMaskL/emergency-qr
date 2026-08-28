import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { chargeBillingKey, PRO_PLAN_PRICE_KRW } from "@/lib/toss";

// Vercel Cron hits this once a day (see vercel.json "crons") to renew any
// Pro subscription whose currentPeriodEnd has passed. Protected by
// CRON_SECRET so random internet traffic can't trigger charges.
//
// A subscription with status "canceled" is NOT renewed (owner turned off
// auto-renewal) — it's left to lapse to Free once currentPeriodEnd passes,
// which the billing page's `isPro` check already handles on its own.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const due = await prisma.subscription.findMany({
    where: {
      plan: "pro",
      status: "active",
      currentPeriodEnd: { lte: new Date() },
      tossBillingKey: { not: null },
    },
    include: { user: true },
  });

  const results: { userId: string; ok: boolean; error?: string }[] = [];

  for (const sub of due) {
    try {
      await chargeBillingKey({
        billingKey: sub.tossBillingKey!,
        customerKey: sub.tossCustomerKey,
        amount: PRO_PLAN_PRICE_KRW,
        orderId: `renew_${Date.now()}_${sub.userId.slice(0, 8)}`,
        orderName: "응급의료 QR카드 Pro 구독 (월간 갱신)",
        customerEmail: sub.user.email,
      });

      const periodEnd = new Date();
      periodEnd.setDate(periodEnd.getDate() + 30);
      await prisma.subscription.update({
        where: { id: sub.id },
        data: { currentPeriodEnd: periodEnd },
      });
      results.push({ userId: sub.userId, ok: true });
    } catch (err) {
      // Card declined, expired, etc. — mark past_due rather than silently
      // keeping "active" with a stale period end. No automatic downgrade
      // to Free or dunning-retry logic yet; a human should follow up.
      await prisma.subscription.update({
        where: { id: sub.id },
        data: { status: "past_due" },
      });
      results.push({ userId: sub.userId, ok: false, error: String(err) });
    }
  }

  return NextResponse.json({ checked: due.length, results });
}
