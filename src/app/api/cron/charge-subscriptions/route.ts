import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { chargeBillingKey, PRO_PLAN_PRICE_KRW } from "@/lib/toss";
import { notifySubscriptionEvent } from "@/lib/notify";

const MAX_ATTEMPTS = 3;
const RETRY_DAYS = 2;

// Vercel Cron hits this once a day (see vercel.json "crons") to renew any
// Pro subscription whose currentPeriodEnd has passed, with simple dunning:
// a failed charge is retried every RETRY_DAYS, up to MAX_ATTEMPTS total,
// before the subscription is downgraded to Free.
//
// A subscription with status "canceled" (owner turned off auto-renewal) is
// NOT included here at all — it's left to lapse to Free once
// currentPeriodEnd passes, which the billing page's `isPro` check already
// handles on its own without any cron involvement.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const due = await prisma.subscription.findMany({
    where: {
      plan: "pro",
      status: { in: ["active", "past_due"] },
      currentPeriodEnd: { lte: new Date() },
      tossBillingKey: { not: null },
    },
    include: { user: { include: { card: true } } },
  });

  const results: { userId: string; ok: boolean; attempt?: number; downgraded?: boolean; error?: string }[] = [];

  for (const sub of due) {
    const telegramChatId = sub.user.card?.telegramChatId ?? null;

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
        data: { status: "active", currentPeriodEnd: periodEnd, failedAttempts: 0 },
      });
      results.push({ userId: sub.userId, ok: true });
    } catch (err) {
      const attempt = sub.failedAttempts + 1;

      if (attempt >= MAX_ATTEMPTS) {
        // Give up — downgrade to Free. tossBillingKey/tossCustomerKey are
        // kept so a future re-subscribe doesn't need a fresh card
        // registration flow (Toss billing keys don't expire on their own).
        await prisma.subscription.update({
          where: { id: sub.id },
          data: { plan: "free", status: "canceled", failedAttempts: 0 },
        });
        await notifySubscriptionEvent({
          userEmail: sub.user.email,
          userName: sub.user.name,
          wasPro: true,
          telegramChatId,
          subject: "Pro 구독이 결제 실패로 해지되었습니다",
          message: `카드 결제가 ${MAX_ATTEMPTS}번 연속 실패해서 Free 플랜으로 전환됐습니다. 대시보드 > 구독에서 다시 시작할 수 있습니다.`,
        });
        results.push({ userId: sub.userId, ok: false, attempt, downgraded: true, error: String(err) });
      } else {
        const retryAt = new Date();
        retryAt.setDate(retryAt.getDate() + RETRY_DAYS);
        await prisma.subscription.update({
          where: { id: sub.id },
          data: { status: "past_due", currentPeriodEnd: retryAt, failedAttempts: attempt },
        });
        await notifySubscriptionEvent({
          userEmail: sub.user.email,
          userName: sub.user.name,
          wasPro: true,
          telegramChatId,
          subject: "Pro 구독 결제에 실패했습니다",
          message: `카드 결제가 실패했습니다 (${attempt}/${MAX_ATTEMPTS}번째). ${RETRY_DAYS}일 후 다시 시도합니다. 카드 정보를 확인해 주세요.`,
        });
        results.push({ userId: sub.userId, ok: false, attempt, error: String(err) });
      }
    }
  }

  return NextResponse.json({ checked: due.length, results });
}
