import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
import { verifyGumroadLicense } from "@/lib/gumroad";

// 사용자가 Gumroad에서 결제 후 이메일로 받은 라이선스 키를 붙여넣으면 호출됨.
// 서버가 Gumroad에 직접 물어봐서 유효성만 확인하고, 그 결과로 우리 DB의
// Subscription을 pro로 올린다 — 카드 정보는 우리 서버를 거치지 않는다.
export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });

  const { licenseKey } = await req.json().catch(() => ({ licenseKey: "" }));
  if (!licenseKey || typeof licenseKey !== "string") {
    return NextResponse.json({ error: "라이선스 키를 입력해주세요." }, { status: 400 });
  }

  const result = await verifyGumroadLicense(licenseKey.trim());
  if (!result.ok) {
    const message =
      result.reason === "network"
        ? "Gumroad 서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요."
        : "유효하지 않은 라이선스 키입니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  if (!result.active) {
    return NextResponse.json(
      { error: "이 라이선스는 이미 해지되었거나 결제가 실패한 상태입니다." },
      { status: 400 }
    );
  }

  const periodEnd = new Date();
  periodEnd.setDate(periodEnd.getDate() + 32); // 다음 날 재확인 크론까지의 여유(그레이스) 기간

  await prisma.subscription.upsert({
    where: { userId },
    create: {
      userId,
      plan: "pro",
      status: "active",
      gumroadLicenseKey: licenseKey.trim(),
      currentPeriodEnd: periodEnd,
      lastVerifiedAt: new Date(),
    },
    update: {
      plan: "pro",
      status: "active",
      gumroadLicenseKey: licenseKey.trim(),
      currentPeriodEnd: periodEnd,
      lastVerifiedAt: new Date(),
    },
  });

  return NextResponse.json({ success: true });
}
