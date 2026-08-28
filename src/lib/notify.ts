import fs from "fs";
import path from "path";
import { Resend } from "resend";
import { sendTelegramMessage } from "@/lib/telegram";

// Notifies the card owner of something (access, billing). Both real channels
// below are Pro-only, matching BUSINESS_MODEL.md's tier table (Free = log
// only). Free plan or unconfigured channels: log only.
//
// Free/no-cost real-time channel: Telegram. See CUSTOMIZATION_GUIDE.md
// "접근 알림" — SMS/카카오 알림톡은 사업자등록·비용 문제로 보류 상태.
function logToFile(line: string) {
  try {
    const logDir = path.join(process.cwd(), "logs");
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(path.join(logDir, "access-notifications.log"), line);
  } catch {
    // Best-effort only (also a no-op on Vercel's read-only filesystem) —
    // never let a logging failure break the caller.
  }
  console.log("[notify]", line.trim());
}

export async function notifyOwnerOfAccess(params: {
  userEmail: string;
  userName: string;
  tier: 1 | 2;
  accessedAt: Date;
  plan: "free" | "pro";
  telegramChatId: string | null;
}): Promise<void> {
  const line = `[${params.accessedAt.toISOString()}] Tier ${params.tier} access on ${params.userName}'s card (notify: ${params.userEmail}, plan: ${params.plan})\n`;
  logToFile(line);

  if (params.plan !== "pro") return; // Free plan: log only, no real send.

  const message = `🚨 <b>${params.userName}</b>님의 응급 의료정보 카드가 열람되었습니다.\n시각: ${params.accessedAt.toLocaleString("ko-KR")}\n범위: ${params.tier === 2 ? "상세정보(2단계) 포함" : "기본정보(1단계)"}\n\n본인이 아니라면 대시보드 &gt; 보안·QR 관리에서 즉시 QR을 재발급하세요.`;

  await sendEmail(params.userEmail, "[응급의료 QR카드] 내 카드가 조회되었습니다", `
    <p>${params.userName}님,</p>
    <p>${params.accessedAt.toLocaleString("ko-KR")}에 회원님의 응급 의료정보 카드가
    열람되었습니다 (${params.tier === 2 ? "상세정보(2단계) 포함" : "기본정보(1단계)"}).</p>
    <p>본인이 아닌 경우, 대시보드의 "보안·QR 관리" 메뉴에서 QR을 즉시 재발급하세요.</p>
  `);

  if (params.telegramChatId) {
    await sendTelegramMessage(params.telegramChatId, message).catch((err) =>
      console.error("[notify:telegram] send failed:", err)
    );
  }
}

// Billing-related alerts (payment failed, downgraded to Free). Same
// Pro-gating as access alerts EXCEPT it fires exactly at the moment Pro is
// being lost, so it uses the plan the subscription had going INTO this
// event, not the plan after — callers pass `wasPro` explicitly.
export async function notifySubscriptionEvent(params: {
  userEmail: string;
  userName: string;
  wasPro: boolean;
  telegramChatId: string | null;
  subject: string;
  message: string; // plain text; used as-is for Telegram, wrapped in <p> for email
}): Promise<void> {
  logToFile(`[${new Date().toISOString()}] billing event for ${params.userName}: ${params.subject}\n`);
  if (!params.wasPro) return;

  await sendEmail(params.userEmail, params.subject, `<p>${params.userName}님,</p><p>${params.message}</p>`);

  if (params.telegramChatId) {
    await sendTelegramMessage(params.telegramChatId, `💳 <b>${params.subject}</b>\n\n${params.message}`).catch(
      (err) => console.error("[notify:telegram] send failed:", err)
    );
  }
}

async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return; // Not configured yet — stays log-only until it is.

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: process.env.NOTIFY_FROM_EMAIL || "onboarding@resend.dev",
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("[notify:email] Resend send failed:", err);
  }
}
