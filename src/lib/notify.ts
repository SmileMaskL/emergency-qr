import fs from "fs";
import path from "path";

// Notifies the card owner that their emergency card was just viewed.
//
// This is a STUB — no real SMS/email provider is wired up. In dev/local use
// it writes to logs/access-notifications.log so you can see it working.
// To wire up a real provider (Solapi/NCP for Korean SMS, Resend for email,
// etc.) see CUSTOMIZATION_GUIDE.md section 3 "접근 알림(SMS/이메일) 연동".
export async function notifyOwnerOfAccess(params: {
  userEmail: string;
  userName: string;
  tier: 1 | 2;
  accessedAt: Date;
}): Promise<void> {
  const line = `[${params.accessedAt.toISOString()}] Tier ${params.tier} access on ${params.userName}'s card (notify: ${params.userEmail})\n`;

  try {
    const logDir = path.join(process.cwd(), "logs");
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(path.join(logDir, "access-notifications.log"), line);
  } catch {
    // Best-effort only — never let a logging failure break the emergency view page.
  }

  if (process.env.NODE_ENV !== "production") {
    console.log("[notify:access]", line.trim());
  }

  // TODO(production): call real SMS/email provider here.
}
