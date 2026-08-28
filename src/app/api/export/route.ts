import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
import { decryptOptional } from "@/lib/crypto";

// PIPA(개인정보보호법) 제35조 — 개인정보 열람·전송 요구권 대응 엔드포인트.
// Returns the user's own data, fully decrypted, as a downloadable JSON file.
export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { consent: true, profile: true, card: { include: { accessLogs: true } } },
  });
  if (!user) return NextResponse.json({ error: "not found" }, { status: 404 });

  const exportPayload = {
    account: { email: user.email, name: user.name, createdAt: user.createdAt },
    consent: user.consent,
    medicalProfile: user.profile
      ? {
          displayName: decryptOptional(user.profile.displayNameEnc),
          bloodType: decryptOptional(user.profile.bloodTypeEnc),
          allergies: decryptOptional(user.profile.allergiesEnc),
          medications: decryptOptional(user.profile.medicationsEnc),
          keyConditions: decryptOptional(user.profile.keyConditionsEnc),
          contact1Name: decryptOptional(user.profile.contact1NameEnc),
          contact1Phone: decryptOptional(user.profile.contact1PhoneEnc),
          contact2Name: decryptOptional(user.profile.contact2NameEnc),
          contact2Phone: decryptOptional(user.profile.contact2PhoneEnc),
          guardianContact: decryptOptional(user.profile.guardianContactEnc),
          fullHistory: decryptOptional(user.profile.fullHistoryEnc),
          doctorInfo: decryptOptional(user.profile.doctorInfoEnc),
          insurance: decryptOptional(user.profile.insuranceEnc),
        }
      : null,
    card: user.card
      ? {
          active: user.card.active,
          createdAt: user.card.createdAt,
          rotatedAt: user.card.rotatedAt,
          notifyOnAccess: user.card.notifyOnAccess,
          hasPin: !!user.card.pinHash,
          accessLogCount: user.card.accessLogs.length,
        }
      : null,
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="my-data-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
