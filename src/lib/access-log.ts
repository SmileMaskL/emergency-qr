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
    await notifyOwnerOfAccess({
      userEmail: owner.email,
      userName: owner.name,
      tier,
      accessedAt: new Date(),
    });
  }
}
