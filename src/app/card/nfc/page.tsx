import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { cardUrl } from "@/lib/qr";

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
    <main className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-xl font-bold">NFC 태그 연동</h1>
      <p className="mt-2 text-sm text-neutral-500">
        QR을 스캔하는 습관이 없는 사람도, NFC를 지원하는 요즘 스마트폰은 태그에 휴대폰을 대기만
        해도 자동으로 링크가 열립니다. 지갑 카드나 팔찌에 NFC 태그를 붙이고 아래 링크를
        기록해두면, 스캔보다 훨씬 직관적인 접근 수단이 됩니다.
      </p>

      <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
        <p className="text-xs font-medium text-neutral-500">이 링크를 NFC 태그에 기록하세요</p>
        <p className="mt-1 break-all font-mono text-sm">{url}</p>
      </div>

      <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm text-neutral-700">
        <li>NTAG213/215 등 빈 NFC 스티커/카드를 준비합니다 (온라인에서 저렴하게 구매 가능).</li>
        <li>
          안드로이드폰에 <span className="font-medium">&quot;NFC Tools&quot;</span> 앱(무료)을
          설치합니다.
        </li>
        <li>앱에서 &quot;쓰기&quot; → &quot;URL/URI 레코드 추가&quot;를 선택하고 위 링크를 입력합니다.</li>
        <li>빈 NFC 태그에 휴대폰을 가까이 대면 링크가 기록됩니다.</li>
        <li>완성된 태그를 지갑, 카드지갑, 팔찌 등에 부착합니다.</li>
      </ol>

      <p className="mt-6 text-xs text-neutral-400">
        주의: QR과 마찬가지로 이 URL은 카드를 재발급(보안·QR 관리 메뉴)하면 즉시 무효화됩니다.
        태그를 새로 만들 때는 최신 링크로 다시 기록해야 합니다.
      </p>
    </main>
  );
}
