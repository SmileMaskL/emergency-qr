import { prisma } from "@/lib/db";
import { hashIp } from "@/lib/crypto";
import { notifyOwnerOfAccess } from "@/lib/notify";
import type { EmergencyCard, User } from "@prisma/client";

export async function recordCardAccess(params: {
  card: EmergencyCard;
  owner: User;
  tier: 1 | 2;
  ip: string;
  userAgent: string | null;
}): Promise<void> {
  const { card, owner, tier, ip, userAgent } = params;

  await prisma.accessLog.create({
    data: {
      cardId: card.id,
      tier,
      ipHash: hashIp(ip),
      userAgent: userAgent?.slice(0, 300),
      notified: card.notifyOnAccess,
    },
  });

  if (card.notifyOnAccess) {
    const subscription = await prisma.subscription.findUnique({ where: { userId: owner.id } });
    const now = new Date();
    const plan =
      subscription?.plan === "pro" && subscription.currentPeriodEnd && subscription.currentPeriodEnd > now
        ? "pro"
        : "free";

    await notifyOwnerOfAccess({
      userEmail: owner.email,
      userName: owner.name,
      tier,
      accessedAt: now,
      plan,
      telegramChatId: card.telegramChatId,
    });
  }
}
