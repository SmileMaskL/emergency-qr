import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendTelegramMessage } from "@/lib/telegram";

// Telegram calls this URL for every message sent to the bot (configured via
// setWebhook — see CUSTOMIZATION_GUIDE.md "접근 알림"). We only care about
// "/start <code>", where <code> is the EmergencyCard.telegramLinkCode shown
// in the dashboard. Anything else is ignored.
export async function POST(req: NextRequest) {
  // Telegram doesn't sign requests by default; a secret path segment or the
  // X-Telegram-Bot-Api-Secret-Token header (set via setWebhook) is the usual
  // guard. We check the header if TELEGRAM_WEBHOOK_SECRET is configured.
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (expected && req.headers.get("x-telegram-bot-api-secret-token") !== expected) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = await req.json().catch(() => null);
  const text: string | undefined = update?.message?.text;
  const chatId: number | undefined = update?.message?.chat?.id;

  if (!text || !chatId) return NextResponse.json({ ok: true });

  const match = text.trim().match(/^\/start\s+(\S+)/);
  if (!match) return NextResponse.json({ ok: true });

  const code = match[1];
  const card = await prisma.emergencyCard.findUnique({ where: { telegramLinkCode: code } });

  if (!card) {
    await sendTelegramMessage(String(chatId), "연동 코드를 찾을 수 없습니다. 대시보드에서 코드를 다시 확인해 주세요.").catch(() => {});
    return NextResponse.json({ ok: true });
  }

  await prisma.emergencyCard.update({
    where: { id: card.id },
    data: { telegramChatId: String(chatId) },
  });

  await sendTelegramMessage(
    String(chatId),
    "✅ 연동 완료! 이제부터 응급 QR카드가 열람되거나 결제 관련 알림이 있을 때 이 채팅으로 알려드립니다."
  ).catch(() => {});

  return NextResponse.json({ ok: true });
}
