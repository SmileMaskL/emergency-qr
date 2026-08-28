import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { decryptOptional } from "@/lib/crypto";
import { verifyPin } from "@/lib/auth";
import { isRateLimited } from "@/lib/rate-limit";
import { recordCardAccess } from "@/lib/access-log";
import { pinSchema } from "@/lib/validation";

// Tier-2 (detailed medical history) access. PIN is only 6 digits, so this is
// rate-limited PER TOKEN (not per IP — an attacker could rotate IPs) to make
// brute-forcing all 1,000,000 combinations impractical: 8 attempts / 10 min.
export async function POST(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;

  if (isRateLimited(`tier2:${token}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = pinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_pin" }, { status: 400 });
  }

  const card = await prisma.emergencyCard.findUnique({
    where: { token },
    include: { user: { include: { profile: true } } },
  });

  if (!card || !card.active || !card.pinHash || !card.user.profile) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const valid = await verifyPin(parsed.data.pin, card.pinHash);
  if (!valid) {
    return NextResponse.json({ error: "invalid_pin" }, { status: 401 });
  }

  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : (req.headers.get("x-real-ip") ?? "unknown");

  await recordCardAccess({
    card,
    owner: card.user,
    tier: 2,
    ip,
    userAgent: req.headers.get("user-agent"),
  });

  const profile = card.user.profile;
  return NextResponse.json({
    fullHistory: decryptOptional(profile.fullHistoryEnc),
    doctorInfo: decryptOptional(profile.doctorInfoEnc),
    insurance: decryptOptional(profile.insuranceEnc),
  });
}
