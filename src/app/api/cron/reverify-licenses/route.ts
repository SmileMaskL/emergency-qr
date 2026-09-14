import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyGumroadLicense } from "@/lib/gumroad";
import { notifySubscriptionEvent } from "@/lib/notify";

// Vercel Cron이 하루 한 번 호출 (vercel.json "crons" 참고). 실제 결제/해지는
// 전부 Gumroad가 알아서 처리하므로, 이 크론은 카드를 청구하지 않는다 —
// 저장해둔 라이선스 키가 "지금도 유효한지"만 Gumroad에 물어보고, 해지/결제
// 실패로 확인되면 Free로 내린다. 네트워크 오류 등으로 확인 자체가 실패하면
// 그레이스 기간(currentPeriodEnd) 안에서는 그대로 Pro를 유지한다 — 일시적인
// Gumroad 장애 때문에 유료 사용자가 잘못 강등되는 것을 막기 위함이다.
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
      gumroadLicenseKey: { not: null },
    },
    include: { user: { include: { card: true } } },
  });

  const results: { userId: string; ok: boolean; downgraded?: boolean; error?: string }[] = [];

  for (const sub of due) {
    const telegramChatId = sub.user.card?.telegramChatId ?? null;

    const result = await verifyGumroadLicense(sub.gumroadLicenseKey!);

    if (!result.ok) {
      // 확인 자체가 실패(네트워크 등) — 그레이스 기간이 남아있으면 유지,
      // 지났으면 만료로 간주해 강등.
      if (sub.currentPeriodEnd && sub.currentPeriodEnd > new Date()) {
        results.push({ userId: sub.userId, ok: true });
        continue;
      }
    } else if (result.active) {
      const periodEnd = new Date();
      periodEnd.setDate(periodEnd.getDate() + 32);
      await prisma.subscription.update({
        where: { id: sub.id },
        data: { currentPeriodEnd: periodEnd, lastVerifiedAt: new Date() },
      });
      results.push({ userId: sub.userId, ok: true });
      continue;
    }

    // 여기 도달 = Gumroad가 명시적으로 해지/실패를 알려줬거나, 그레이스 기간도 지남
    await prisma.subscription.update({
      where: { id: sub.id },
      data: { plan: "free", status: "canceled", lastVerifiedAt: new Date() },
    });
    await notifySubscriptionEvent({
      userEmail: sub.user.email,
      userName: sub.user.name,
      wasPro: true,
      telegramChatId,
      subject: "Pro 구독이 해지되었습니다",
      message: "Gumroad 구독이 해지되었거나 결제에 실패해서 Free 플랜으로 전환됐습니다. 대시보드 > 구독에서 다시 시작할 수 있습니다.",
    });
    results.push({ userId: sub.userId, ok: false, downgraded: true });
  }

  return NextResponse.json({ checked: due.length, results });
}
