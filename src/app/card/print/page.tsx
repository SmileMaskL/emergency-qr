import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { decryptOptional } from "@/lib/crypto";
import { cardQrDataUrl, cardUrl } from "@/lib/qr";
import PrintButton from "./PrintButton";

export default async function PrintCardPage() {
  const user = await requireUser();
  const card = await prisma.emergencyCard.findUnique({ where: { userId: user.id } });
  const profile = await prisma.medicalProfile.findUnique({ where: { userId: user.id } });

  if (!card || !profile) {
    return (
      <main className="bg-hero-gradient flex-1 px-4 py-10">
        <div className="surface-card mx-auto max-w-md p-6 text-sm text-[var(--muted)]">
          먼저 대시보드에서 의료정보를 입력해야 카드를 인쇄할 수 있습니다.
        </div>
      </main>
    );
  }

  const qr = await cardQrDataUrl(card.token);
  const displayName = decryptOptional(profile.displayNameEnc) || user.name;
  const bloodType = decryptOptional(profile.bloodTypeEnc);
  const allergies = decryptOptional(profile.allergiesEnc);
  const medications = decryptOptional(profile.medicationsEnc);
  const keyConditions = decryptOptional(profile.keyConditionsEnc);
  const contact1Name = decryptOptional(profile.contact1NameEnc);
  const contact1Phone = decryptOptional(profile.contact1PhoneEnc);

  return (
    <main className="bg-hero-gradient flex-1 px-4 py-8">
      <div className="mx-auto max-w-3xl">
      <div className="surface-card mb-6 flex items-center justify-between p-5 print:hidden">
        <div>
          <h1 className="text-2xl font-bold">카드 인쇄</h1>
          <p className="text-sm text-[var(--muted)]">
            QR을 스캔하지 않아도 카드 자체에 핵심 정보가 글자로 인쇄됩니다. 지갑 크기로 잘라 소지하세요.
          </p>
        </div>
        <PrintButton />
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        {/* Front */}
        <div className="aspect-[85.6/54] rounded-xl border-4 border-red-600 bg-white p-4 text-black shadow-sm">
          <div className="flex items-center gap-2 text-red-700">
            <span aria-hidden className="text-xl">⚕</span>
            <span className="text-xs font-extrabold">EMERGENCY MEDICAL / 응급의료정보</span>
          </div>
          <p className="mt-2 text-lg font-bold">{displayName}</p>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] leading-tight">
            <p><span className="font-semibold">혈액형</span> {bloodType || "-"}</p>
            <p><span className="font-semibold">비상연락처</span> {contact1Phone || "-"}</p>
            <p className="col-span-2"><span className="font-semibold text-red-700">알레르기</span> {allergies || "없음"}</p>
            <p className="col-span-2"><span className="font-semibold">복용약</span> {medications || "없음"}</p>
            <p className="col-span-2"><span className="font-semibold text-red-700">지병</span> {keyConditions || "없음"}</p>
          </div>
          <p className="mt-2 text-[9px] text-neutral-500">
            연락처 {contact1Name}: {contact1Phone}
          </p>
        </div>

        {/* Back */}
        <div className="aspect-[85.6/54] rounded-xl border-4 border-neutral-300 bg-white p-4 text-center text-black shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="응급 QR코드" className="mx-auto h-28 w-28" />
          <p className="mt-1 break-all text-[8px] text-neutral-400">{cardUrl(card.token)}</p>
          <p className="mt-2 text-[10px] font-medium">
            발견자/구급대원: 스캔하거나 앞면 정보를 확인하세요.
          </p>
          <p className="text-[9px] text-neutral-500">
            Finder/EMS: scan this code or read the front side for full details.
          </p>
        </div>
      </div>

      <p className="mt-6 text-xs text-[var(--muted)] print:hidden">
        QR을 분실하거나 유출되었다고 생각되면 보안·QR 관리 메뉴에서 재발급하세요. 재발급하면 이
        카드는 즉시 작동하지 않습니다.
      </p>
      </div>
    </main>
  );
}
