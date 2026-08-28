import { Power, KeyRound, BellRing, RotateCcw } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import {
  SetPinButton,
  RemovePinButton,
  RotateTokenButton,
  ToggleActiveButton,
  ToggleNotifyButton,
} from "./SecurityControls";

export default async function SecurityPage() {
  const user = await requireUser();
  const card = await prisma.emergencyCard.findUniqueOrThrow({ where: { userId: user.id } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">보안 · QR 관리</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">카드 접근 권한과 QR을 관리하세요.</p>
      </div>

      <SectionCard icon={Power} tone="accent" title="카드 상태">
        <p className="text-sm text-[var(--muted)]">
          비활성화하면 QR/링크를 스캔해도 &quot;정보 없음&quot; 화면만 표시됩니다.
        </p>
        <ToggleActiveButton active={card.active} />
      </SectionCard>

      <SectionCard icon={KeyRound} tone="accent" title="2단계(상세정보) PIN">
        <p className="text-sm text-[var(--muted)]">
          PIN을 설정하면 상세 병력·의료진 정보는 이 6자리 PIN을 입력해야만 열람할 수 있습니다.
        </p>
        <div className="flex flex-wrap gap-3">
          <SetPinButton hasPin={!!card.pinHash} />
          {card.pinHash && <RemovePinButton />}
        </div>
      </SectionCard>

      <SectionCard icon={BellRing} tone="accent" title="접근 알림">
        <p className="text-sm text-[var(--muted)]">
          카드가 열람될 때마다 알림을 받습니다 (개발 환경: logs/access-notifications.log 기록).
        </p>
        <ToggleNotifyButton enabled={card.notifyOnAccess} />
      </SectionCard>

      <SectionCard icon={RotateCcw} tone="danger" title="QR코드 재발급">
        <p className="text-sm text-red-700 dark:text-red-400">
          카드를 분실했거나 QR이 원치 않는 곳에 공유된 경우 사용하세요. 재발급 즉시 기존에
          인쇄되었거나 저장된 모든 QR코드/링크가 작동을 멈춥니다.
        </p>
        <RotateTokenButton />
      </SectionCard>
    </div>
  );
}

function SectionCard({
  icon: Icon,
  tone,
  title,
  children,
}: {
  icon: typeof Power;
  tone: "accent" | "danger";
  title: string;
  children: React.ReactNode;
}) {
  const isDanger = tone === "danger";
  return (
    <section
      className={`surface-card space-y-3 p-6 ${
        isDanger ? "border-red-200 bg-red-50/50 dark:border-red-900/50 dark:bg-red-950/20" : ""
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            isDanger
              ? "bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400"
              : "bg-[var(--accent-soft)] text-[var(--accent)]"
          }`}
        >
          <Icon className="h-4 w-4" />
        </span>
        <h2 className={`font-bold ${isDanger ? "text-red-800 dark:text-red-300" : ""}`}>{title}</h2>
      </div>
      {children}
    </section>
  );
}
