import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { decryptOptional } from "@/lib/crypto";
import ProfileForm, { type ProfileDefaults } from "./ProfileForm";

export default async function ProfilePage() {
  const user = await requireUser();
  const profile = await prisma.medicalProfile.findUnique({ where: { userId: user.id } });

  const defaults: ProfileDefaults = {
    displayName: decryptOptional(profile?.displayNameEnc) || user.name,
    bloodType: decryptOptional(profile?.bloodTypeEnc),
    allergies: decryptOptional(profile?.allergiesEnc),
    medications: decryptOptional(profile?.medicationsEnc),
    keyConditions: decryptOptional(profile?.keyConditionsEnc),
    contact1Name: decryptOptional(profile?.contact1NameEnc),
    contact1Phone: decryptOptional(profile?.contact1PhoneEnc),
    contact2Name: decryptOptional(profile?.contact2NameEnc),
    contact2Phone: decryptOptional(profile?.contact2PhoneEnc),
    guardianContact: decryptOptional(profile?.guardianContactEnc),
    fullHistory: decryptOptional(profile?.fullHistoryEnc),
    doctorInfo: decryptOptional(profile?.doctorInfoEnc),
    insurance: decryptOptional(profile?.insuranceEnc),
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">의료정보 입력</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">응급 카드에 표시될 정보를 관리하세요.</p>
      </div>
      <ProfileForm defaults={defaults} />
    </div>
  );
}
