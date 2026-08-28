import { prisma } from "@/lib/db";
import { decryptOptional } from "@/lib/crypto";
import { getClientIp } from "@/lib/request-ip";
import { recordCardAccess } from "@/lib/access-log";
import { headers } from "next/headers";
import Tier2Unlock from "./Tier2Unlock";

export default async function EmergencyViewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const card = await prisma.emergencyCard.findUnique({
    where: { token },
    include: { user: { include: { profile: true } } },
  });

  if (!card || !card.active || !card.user.profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-neutral-100 px-4 dark:bg-neutral-950">
        <div className="surface-card max-w-md p-8 text-center">
          <p className="text-lg font-semibold">이 응급정보 카드는 현재 이용할 수 없습니다.</p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            링크가 잘못되었거나, 소유자가 카드를 비활성화했거나 삭제했습니다.
          </p>
        </div>
      </main>
    );
  }

  const profile = card.user.profile;
  const ip = await getClientIp();
  const userAgent = (await headers()).get("user-agent");

  await recordCardAccess({ card, owner: card.user, tier: 1, ip, userAgent });

  const displayName = decryptOptional(profile.displayNameEnc) || card.user.name;
  const bloodType = decryptOptional(profile.bloodTypeEnc);
  const allergies = decryptOptional(profile.allergiesEnc);
  const medications = decryptOptional(profile.medicationsEnc);
  const keyConditions = decryptOptional(profile.keyConditionsEnc);
  const contact1Name = decryptOptional(profile.contact1NameEnc);
  const contact1Phone = decryptOptional(profile.contact1PhoneEnc);
  const contact2Name = decryptOptional(profile.contact2NameEnc);
  const contact2Phone = decryptOptional(profile.contact2PhoneEnc);
  const guardianContact = decryptOptional(profile.guardianContactEnc);

  return (
    <main className="flex min-h-screen justify-center bg-neutral-100 px-4 py-8 dark:bg-neutral-950">
      <div className="h-fit w-full max-w-md rounded-2xl border-4 border-red-600 bg-white p-5 shadow-xl dark:bg-neutral-900">
        <div className="mb-3 flex items-center gap-2 text-red-700 dark:text-red-400">
          <span aria-hidden className="text-2xl">⚕</span>
          <h1 className="text-lg font-extrabold">응급 의료정보 / EMERGENCY MEDICAL INFO</h1>
        </div>

        <p className="text-xl font-bold">{displayName}</p>

        <dl className="mt-4 space-y-2 text-sm">
          <Item label="혈액형 / Blood Type" value={bloodType} />
          <Item label="알레르기 / Allergies" value={allergies} emphasize />
          <Item label="복용 약물 / Medications" value={medications} />
          <Item label="주요 지병 / Conditions" value={keyConditions} emphasize />
          <Item label="비상연락처 1" value={joinContact(contact1Name, contact1Phone)} />
          <Item label="비상연락처 2" value={joinContact(contact2Name, contact2Phone)} />
          <Item label="법정대리인 연락처" value={guardianContact} />
        </dl>

        {card.pinHash && <Tier2Unlock token={token} />}

        <p className="mt-6 border-t border-neutral-200 pt-3 text-xs text-neutral-400 dark:border-neutral-800">
          이 페이지 열람은 카드 소유자에게 자동으로 알림이 전송됩니다. First responder: this
          page was auto-generated from a QR/NFC tag and the owner has been notified of this view.
        </p>
      </div>
    </main>
  );
}

function joinContact(name: string, phone: string): string {
  if (!name && !phone) return "";
  return [name, phone].filter(Boolean).join(" · ");
}

function Item({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs font-medium text-neutral-500">{label}</dt>
      <dd className={emphasize ? "font-bold text-red-700" : "font-medium"}>{value}</dd>
    </div>
  );
}
