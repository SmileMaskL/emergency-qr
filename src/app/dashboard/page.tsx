import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { cardQrDataUrl, cardUrl } from "@/lib/qr";

export default async function DashboardOverviewPage() {
  const user = await requireUser();
  const card = await prisma.emergencyCard.findUnique({ where: { userId: user.id } });
  const profile = await prisma.medicalProfile.findUnique({ where: { userId: user.id } });
  const accessCount = card
    ? await prisma.accessLog.count({ where: { cardId: card.id } })
    : 0;

  if (!card) return <p>카드 정보를 불러올 수 없습니다.</p>;

  const qr = await cardQrDataUrl(card.token);

  return (
    <div className="grid gap-6 sm:grid-cols-[280px_1fr]">
      <div className="rounded-xl border border-neutral-200 p-4 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="응급 QR코드" className="mx-auto h-56 w-56" />
        <p className="mt-3 break-all text-xs text-neutral-500">{cardUrl(card.token)}</p>
        <span
          className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium ${
            card.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}
        >
          {card.active ? "카드 활성화됨" : "카드 비활성화됨"}
        </span>
      </div>

      <div className="space-y-4">
        {!profile && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
            아직 의료정보를 입력하지 않았습니다.{" "}
            <Link href="/dashboard/profile" className="font-medium underline">
              지금 입력하기
            </Link>
          </div>
        )}

        <Stat label="총 열람 횟수" value={`${accessCount}회`} />
        <Stat label="2단계(상세정보) PIN" value={card.pinHash ? "설정됨" : "미설정"} />
        <Stat label="접근 알림" value={card.notifyOnAccess ? "켜짐" : "꺼짐"} />

        <div className="flex flex-wrap gap-2 pt-2">
          <Link
            href="/dashboard/profile"
            className="rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white"
          >
            의료정보 수정
          </Link>
          <Link
            href="/card/print"
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium"
          >
            카드 인쇄
          </Link>
          <Link
            href={`/e/${card.token}`}
            target="_blank"
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium"
          >
            응급 화면 미리보기
          </Link>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-neutral-200 px-4 py-3 text-sm">
      <span className="text-neutral-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
