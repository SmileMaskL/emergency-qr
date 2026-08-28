import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("올바른 이메일 형식이 아닙니다."),
  password: z.string().min(8, "비밀번호는 8자 이상이어야 합니다."),
  name: z.string().min(1, "이름을 입력해 주세요.").max(50),
  generalConsent: z.literal(true, {
    error: "이용약관 및 개인정보 처리방침에 동의해야 가입할 수 있습니다.",
  }),
  sensitiveConsent: z.literal(true, {
    error: "민감정보(건강정보) 수집·이용에 동의해야 가입할 수 있습니다.",
  }),
  publicViewConsent: z.literal(true, {
    error: "응급정보 공개 범위 동의가 필요합니다.",
  }),
  isMinor: z.boolean(),
  guardianName: z.string().max(50).optional(),
  guardianConsent: z.boolean().optional(),
}).refine(
  (data) => !data.isMinor || (data.guardianConsent === true && !!data.guardianName?.trim()),
  {
    message: "만 14세 미만은 법정대리인 이름과 동의가 필요합니다.",
    path: ["guardianConsent"],
  }
);

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const profileSchema = z.object({
  displayName: z.string().min(1, "카드에 표시할 이름을 입력해 주세요.").max(50),
  bloodType: z.string().max(10).optional(),
  allergies: z.string().max(500).optional(),
  medications: z.string().max(500).optional(),
  keyConditions: z.string().max(500).optional(),
  contact1Name: z.string().max(50).optional(),
  contact1Phone: z.string().max(30).optional(),
  contact2Name: z.string().max(50).optional(),
  contact2Phone: z.string().max(30).optional(),
  guardianContact: z.string().max(100).optional(),
  fullHistory: z.string().max(4000).optional(),
  doctorInfo: z.string().max(300).optional(),
  insurance: z.string().max(300).optional(),
});

export const pinSchema = z.object({
  pin: z.string().regex(/^\d{6}$/, "PIN은 6자리 숫자여야 합니다."),
});
