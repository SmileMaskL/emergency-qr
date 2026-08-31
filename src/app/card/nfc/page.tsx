import { Nfc, Info } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { cardUrl } from "@/lib/qr";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";

// NFC tags can't be written from a plain server-rendered page — writing
// requires the Web NFC API, which only works on Chrome for Android over
// HTTPS with a user gesture (no iOS support at all as of this writing).
// Rather than build a fragile write flow, this page gives the owner the
// exact URL to write using a free NFC-writer app, which works on every
// phone/tag combination.
export default async function NfcGuidePage() {
  const user = await requireUser();
  const card = await prisma.emergencyCard.findUnique({ where: { userId: user.id } });
  if (!card) return null;

  const url = cardUrl(card.token);

  return (
    <main className="bg-hero-gradient flex-1 px-4 py-10">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Nfc className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-bold">NFC 태그 연동</h1>
        </div>

        <p className="text-sm leading-relaxed text-[var(--muted)]">
          QR을 스캔하는 습관이 없는 사람도, NFC를 지원하는 요즘 스마트폰은 태그에 휴대폰을 대기만
          해도 자동으로 링크가 열립니다. 지갑 카드나 팔찌에 NFC 태그를 붙이고 아래 링크를
          기록해두면, 스캔보다 훨씬 직관적인 접근 수단이 됩니다.
        </p>

        <div className="surface-card mt-5 p-4">
          <p className="text-xs font-semibold text-[var(--muted)]">이 링크를 NFC 태그에 기록하세요</p>
          <p className="mt-1 break-all rounded-lg bg-[var(--background)] px-3 py-2 font-mono text-sm">
            {url}
          </p>
        </div>

        <ol className="surface-card mt-5 space-y-3 p-6 text-sm">
          {[
            "NTAG213/215 등 빈 NFC 스티커/카드를 준비합니다 (온라인에서 저렴하게 구매 가능).",
            <>안드로이드폰에 <span className="font-semibold">&quot;NFC Tools&quot;</span> 앱(무료)을 설치합니다.</>,
            '앱에서 "쓰기" → "URL/URI 레코드 추가"를 선택하고 위 링크를 입력합니다.',
            "빈 NFC 태그에 휴대폰을 가까이 대면 링크가 기록됩니다.",
            "완성된 태그를 지갑, 카드지갑, 팔찌 등에 부착합니다.",
          ].map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
          <Info className="h-4 w-4 shrink-0" />
          <p>
            주의: QR과 마찬가지로 이 URL은 카드를 재발급(보안·QR 관리 메뉴)하면 즉시 무효화됩니다.
            태그를 새로 만들 때는 최신 링크로 다시 기록해야 합니다.
          </p>
        </div>

        <div className="mt-5 space-y-4">
          <AdSenseSlot />
          <CoupangBanner />
        </div>
      </div>
    </main>
  );
}
