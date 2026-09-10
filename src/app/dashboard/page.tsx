import Link from "next/link";
import { Eye, Pencil, Printer, ScanLine, KeyRound, BellRing, AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { cardQrDataUrl, cardUrl } from "@/lib/qr";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";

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
    <div className="space-y-6">
      <CoupangBanner />

      <div>
        <h1 className="text-2xl font-bold">개요</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">내 응급 카드 상태를 한눈에 확인하세요.</p>
      </div>

      {!profile && (
        <div className="surface-card flex items-center gap-3 border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            아직 의료정보를 입력하지 않았습니다.{" "}
            <Link href="/dashboard/profile" className="font-semibold underline">
              지금 입력하기
            </Link>
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="surface-card p-6 text-center">
          <div className="mx-auto w-fit rounded-2xl border border-[var(--border)] bg-white p-3 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="응급 QR코드" className="h-48 w-48" />
          </div>
          <p className="mt-4 break-all rounded-lg bg-[var(--background)] px-3 py-2 text-xs text-[var(--muted)]">
            {cardUrl(card.token)}
          </p>
          <span
            className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              card.active
                ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${card.active ? "bg-green-500" : "bg-red-500"}`}
            />
            {card.active ? "카드 활성화됨" : "카드 비활성화됨"}
          </span>
        </div>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat icon={ScanLine} label="총 열람 횟수" value={`${accessCount}회`} />
            <Stat icon={KeyRound} label="2단계 PIN" value={card.pinHash ? "설정됨" : "미설정"} />
            <Stat icon={BellRing} label="접근 알림" value={card.notifyOnAccess ? "켜짐" : "꺼짐"} />
          </div>

          <div className="surface-card flex flex-wrap gap-3 p-5">
            <Link
              href="/dashboard/profile"
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Pencil className="h-4 w-4" />
              의료정보 수정
            </Link>
            <Link
              href="/card/print"
              className="surface-card surface-card--hover inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              <Printer className="h-4 w-4" />
              카드 인쇄
            </Link>
            <Link
              href={`/e/${card.token}`}
              target="_blank"
              className="surface-card surface-card--hover inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              <Eye className="h-4 w-4" />
              응급 화면 미리보기
            </Link>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <AdSenseSlot />
        <CoupangBanner />
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Eye;
  label: string;
  value: string;
}) {
  return (
    <div className="surface-card p-4">
      <Icon className="h-4 w-4 text-[var(--accent)]" />
      <p className="mt-2 text-lg font-bold">{value}</p>
      <p className="text-xs text-[var(--muted)]">{label}</p>
    </div>
  );
}
