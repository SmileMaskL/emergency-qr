"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { clearSession, hashPin } from "@/lib/auth";
import { encryptOptional } from "@/lib/crypto";
import { generateCardToken, generatePin } from "@/lib/token";
import { profileSchema, pinSchema } from "@/lib/validation";

export type FormState = { error?: string; success?: string };

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}

export async function updateProfileAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await requireUser();

  const parsed = profileSchema.safeParse({
    displayName: String(formData.get("displayName") ?? ""),
    bloodType: String(formData.get("bloodType") ?? ""),
    allergies: String(formData.get("allergies") ?? ""),
    medications: String(formData.get("medications") ?? ""),
    keyConditions: String(formData.get("keyConditions") ?? ""),
    contact1Name: String(formData.get("contact1Name") ?? ""),
    contact1Phone: String(formData.get("contact1Phone") ?? ""),
    contact2Name: String(formData.get("contact2Name") ?? ""),
    contact2Phone: String(formData.get("contact2Phone") ?? ""),
    guardianContact: String(formData.get("guardianContact") ?? ""),
    fullHistory: String(formData.get("fullHistory") ?? ""),
    doctorInfo: String(formData.get("doctorInfo") ?? ""),
    insurance: String(formData.get("insurance") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요." };
  }
  const d = parsed.data;

  await prisma.medicalProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      displayNameEnc: encryptOptional(d.displayName) ?? "",
      bloodTypeEnc: encryptOptional(d.bloodType),
      allergiesEnc: encryptOptional(d.allergies),
      medicationsEnc: encryptOptional(d.medications),
      keyConditionsEnc: encryptOptional(d.keyConditions),
      contact1NameEnc: encryptOptional(d.contact1Name),
      contact1PhoneEnc: encryptOptional(d.contact1Phone),
      contact2NameEnc: encryptOptional(d.contact2Name),
      contact2PhoneEnc: encryptOptional(d.contact2Phone),
      guardianContactEnc: encryptOptional(d.guardianContact),
      fullHistoryEnc: encryptOptional(d.fullHistory),
      doctorInfoEnc: encryptOptional(d.doctorInfo),
      insuranceEnc: encryptOptional(d.insurance),
    },
    update: {
      displayNameEnc: encryptOptional(d.displayName) ?? "",
      bloodTypeEnc: encryptOptional(d.bloodType),
      allergiesEnc: encryptOptional(d.allergies),
      medicationsEnc: encryptOptional(d.medications),
      keyConditionsEnc: encryptOptional(d.keyConditions),
      contact1NameEnc: encryptOptional(d.contact1Name),
      contact1PhoneEnc: encryptOptional(d.contact1Phone),
      contact2NameEnc: encryptOptional(d.contact2Name),
      contact2PhoneEnc: encryptOptional(d.contact2Phone),
      guardianContactEnc: encryptOptional(d.guardianContact),
      fullHistoryEnc: encryptOptional(d.fullHistory),
      doctorInfoEnc: encryptOptional(d.doctorInfo),
      insuranceEnc: encryptOptional(d.insurance),
    },
  });

  revalidatePath("/dashboard");
  return { success: "저장되었습니다." };
}

export async function setPinAction(
  _prevState: FormState & { pin?: string },
  _formData: FormData
): Promise<FormState & { pin?: string }> {
  const user = await requireUser();
  const pin = generatePin();
  const pinHash = await hashPin(pin);

  await prisma.emergencyCard.update({
    where: { userId: user.id },
    data: { pinHash },
  });

  revalidatePath("/dashboard/security");
  // The plaintext PIN is returned ONCE here so the UI can show it to the
  // owner; it is never stored or logged anywhere else.
  return { success: "2단계(상세정보) PIN이 생성되었습니다. 지금만 표시되니 꼭 저장하세요.", pin };
}

export async function removePinAction(_prevState: FormState, _formData: FormData): Promise<FormState> {
  const user = await requireUser();
  await prisma.emergencyCard.update({
    where: { userId: user.id },
    data: { pinHash: null },
  });
  revalidatePath("/dashboard/security");
  return { success: "2단계 PIN이 제거되었습니다. 상세정보 열람이 비활성화됩니다." };
}

export async function rotateTokenAction(_prevState: FormState, _formData: FormData): Promise<FormState> {
  const user = await requireUser();
  await prisma.emergencyCard.update({
    where: { userId: user.id },
    data: { token: generateCardToken(), rotatedAt: new Date() },
  });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/security");
  return { success: "새 QR코드가 발급되었습니다. 이전에 인쇄/저장된 QR코드는 더 이상 작동하지 않습니다." };
}

export async function toggleCardActiveAction(_prevState: FormState, _formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const card = await prisma.emergencyCard.findUniqueOrThrow({ where: { userId: user.id } });
  await prisma.emergencyCard.update({
    where: { userId: user.id },
    data: { active: !card.active },
  });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/security");
  return { success: !card.active ? "카드가 활성화되었습니다." : "카드가 비활성화되었습니다." };
}

export async function toggleNotifyAction(_prevState: FormState, _formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const card = await prisma.emergencyCard.findUniqueOrThrow({ where: { userId: user.id } });
  await prisma.emergencyCard.update({
    where: { userId: user.id },
    data: { notifyOnAccess: !card.notifyOnAccess },
  });
  revalidatePath("/dashboard/security");
  return { success: "알림 설정이 변경되었습니다." };
}

export async function verifyPinFormat(pin: string): Promise<boolean> {
  return pinSchema.safeParse({ pin }).success;
}

export async function deleteAccountAction(_prevState: FormState, _formData: FormData): Promise<FormState> {
  const user = await requireUser();
  await prisma.user.delete({ where: { id: user.id } }); // cascades to all related rows
  await clearSession();
  redirect("/");
}

// Downgrades to Free at the end of the current paid period rather than
// refunding. Setting status to "canceled" (not touching plan/currentPeriodEnd)
// is what the daily cron (src/app/api/cron/charge-subscriptions/route.ts)
// checks to skip this subscription for renewal — no separate "cancel on
// Toss's side" call is needed since we're the ones deciding whether to charge.
export async function cancelSubscriptionAction(
  _prevState: FormState,
  _formData: FormData
): Promise<FormState> {
  const user = await requireUser();
  await prisma.subscription.update({
    where: { userId: user.id },
    data: { status: "canceled" },
  });
  revalidatePath("/dashboard/billing");
  return { success: "구독이 취소되었습니다. 만료일까지는 Pro 기능을 계속 이용할 수 있습니다." };
}

export async function unlinkTelegramAction(
  _prevState: FormState,
  _formData: FormData
): Promise<FormState> {
  const user = await requireUser();
  await prisma.emergencyCard.update({
    where: { userId: user.id },
    data: { telegramChatId: null },
  });
  revalidatePath("/dashboard/security");
  return { success: "텔레그램 연동이 해제되었습니다." };
}
