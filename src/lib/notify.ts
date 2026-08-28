import fs from "fs";
import path from "path";
import { Resend } from "resend";

// Notifies the card owner that their emergency card was just viewed.
//
// Free plan: logged only (console + logs/access-notifications.log in dev;
// Vercel's filesystem is read-only in production so the file write is a
// best-effort no-op there — the console.log is what actually shows up in
// Vercel's function logs).
// Pro plan: also sends a real email via Resend, IF RESEND_API_KEY is set.
// SMS/카카오 알림톡은 아직 연동되지 않음 — CUSTOMIZATION_GUIDE.md 3번 참고
// (개인 사업자등록 없이는 카카오 알림톡 발신 승인이 사실상 불가능하고, SMS는
// 건당 비용이 발생해 무료 운영 원칙과 충돌함).
export async function notifyOwnerOfAccess(params: {
  userEmail: string;
  userName: string;
  tier: 1 | 2;
  accessedAt: Date;
  plan: "free" | "pro";
}): Promise<void> {
  const line = `[${params.accessedAt.toISOString()}] Tier ${params.tier} access on ${params.userName}'s card (notify: ${params.userEmail}, plan: ${params.plan})\n`;

  try {
    const logDir = path.join(process.cwd(), "logs");
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(path.join(logDir, "access-notifications.log"), line);
  } catch {
    // Best-effort only — never let a logging failure break the emergency view page.
  }

  console.log("[notify:access]", line.trim());

  if (params.plan !== "pro") return; // Free plan: log only, no real send.

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return; // Not configured yet — stays log-only until it is.

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: process.env.NOTIFY_FROM_EMAIL || "onboarding@resend.dev",
      to: params.userEmail,
      subject: "[응급의료 QR카드] 내 카드가 조회되었습니다",
      html: `
        <p>${params.userName}님,</p>
        <p>${params.accessedAt.toLocaleString("ko-KR")}에 회원님의 응급 의료정보 카드가
        열람되었습니다 (${params.tier === 2 ? "상세정보(2단계) 포함" : "기본정보(1단계)"}).</p>
        <p>본인이 아닌 경우, 대시보드의 "보안·QR 관리" 메뉴에서 QR을 즉시 재발급하세요.</p>
      `,
    });
  } catch (err) {
    // Never let a notification failure break the emergency view page.
    console.error("[notify:email] Resend send failed:", err);
  }
}
