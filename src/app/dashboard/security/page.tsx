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
      <h1 className="text-xl font-bold">보안 · QR 관리</h1>

      <section className="space-y-3 rounded-xl border border-neutral-200 p-4">
        <h2 className="font-semibold">카드 상태</h2>
        <p className="text-sm text-neutral-500">
          비활성화하면 QR/링크를 스캔해도 &quot;정보 없음&quot; 화면만 표시됩니다.
        </p>
        <ToggleActiveButton active={card.active} />
      </section>

      <section className="space-y-3 rounded-xl border border-neutral-200 p-4">
        <h2 className="font-semibold">2단계(상세정보) PIN</h2>
        <p className="text-sm text-neutral-500">
          PIN을 설정하면 상세 병력·의료진 정보는 이 6자리 PIN을 입력해야만 열람할 수 있습니다.
        </p>
        <div className="flex flex-wrap gap-3">
          <SetPinButton hasPin={!!card.pinHash} />
          {card.pinHash && <RemovePinButton />}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-neutral-200 p-4">
        <h2 className="font-semibold">접근 알림</h2>
        <p className="text-sm text-neutral-500">
          카드가 열람될 때마다 알림을 받습니다 (개발 환경: logs/access-notifications.log 기록).
        </p>
        <ToggleNotifyButton enabled={card.notifyOnAccess} />
      </section>

      <section className="space-y-3 rounded-xl border border-red-200 bg-red-50/40 p-4">
        <h2 className="font-semibold text-red-800">QR코드 재발급</h2>
        <p className="text-sm text-red-700">
          카드를 분실했거나 QR이 원치 않는 곳에 공유된 경우 사용하세요. 재발급 즉시 기존에
          인쇄되었거나 저장된 모든 QR코드/링크가 작동을 멈춥니다.
        </p>
        <RotateTokenButton />
      </section>
    </div>
  );
}
