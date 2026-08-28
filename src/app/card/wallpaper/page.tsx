import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { decryptOptional } from "@/lib/crypto";
import { cardQrDataUrl } from "@/lib/qr";
import WallpaperGenerator from "./WallpaperGenerator";

export default async function WallpaperPage() {
  const user = await requireUser();
  const card = await prisma.emergencyCard.findUnique({ where: { userId: user.id } });
  const profile = await prisma.medicalProfile.findUnique({ where: { userId: user.id } });

  if (!card || !profile) {
    return (
      <main className="mx-auto max-w-md px-4 py-10 text-sm text-neutral-500">
        먼저 대시보드에서 의료정보를 입력해야 잠금화면 이미지를 만들 수 있습니다.
      </main>
    );
  }

  const qr = await cardQrDataUrl(card.token);

  return (
    <main className="mx-auto max-w-md px-4 py-8">
      <h1 className="text-xl font-bold">잠금화면 배경 만들기</h1>
      <p className="mt-1 mb-6 text-sm text-neutral-500">
        QR을 스캔할 줄 모르는 사람도 휴대폰을 켜기만 하면(잠금 해제 없이) 핵심 응급정보를 바로 볼 수
        있습니다. 만든 이미지를 휴대폰 잠금화면 배경으로 설정하세요.
      </p>
      <WallpaperGenerator
        qrDataUrl={qr}
        displayName={decryptOptional(profile.displayNameEnc) || user.name}
        bloodType={decryptOptional(profile.bloodTypeEnc)}
        allergies={decryptOptional(profile.allergiesEnc)}
        contact1Phone={decryptOptional(profile.contact1PhoneEnc)}
      />
    </main>
  );
}
