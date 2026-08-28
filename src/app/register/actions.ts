"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { generateCardToken } from "@/lib/token";
import { registerSchema } from "@/lib/validation";
import { CONSENT_VERSION } from "@/lib/consent-text";

export type RegisterState = { error?: string };

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    name: String(formData.get("name") ?? ""),
    generalConsent: formData.get("generalConsent") === "on",
    sensitiveConsent: formData.get("sensitiveConsent") === "on",
    publicViewConsent: formData.get("publicViewConsent") === "on",
    isMinor: formData.get("isMinor") === "on",
    guardianName: String(formData.get("guardianName") ?? ""),
    guardianConsent: formData.get("guardianConsent") === "on",
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요." };
  }
  const data = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return { error: "이미 가입된 이메일입니다." };
  }

  const passwordHash = await hashPassword(data.password);
  const now = new Date();

  const user = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      passwordHash,
      consent: {
        create: {
          consentVersion: CONSENT_VERSION,
          generalConsent: true,
          generalConsentAt: now,
          sensitiveConsent: true,
          sensitiveConsentAt: now,
          publicViewConsent: true,
          publicViewConsentAt: now,
          isMinor: data.isMinor,
          guardianName: data.isMinor ? data.guardianName : null,
          guardianConsent: data.isMinor ? !!data.guardianConsent : false,
          guardianConsentAt: data.isMinor ? now : null,
        },
      },
      card: {
        create: {
          token: generateCardToken(),
        },
      },
    },
  });

  await createSession(user.id);
  redirect("/dashboard");
}
