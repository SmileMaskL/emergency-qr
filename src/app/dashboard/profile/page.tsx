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
      <h1 className="mb-4 text-xl font-bold">의료정보 입력</h1>
      <ProfileForm defaults={defaults} />
    </div>
  );
}
