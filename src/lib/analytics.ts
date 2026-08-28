import { prisma } from "@/lib/db";
import { hashIp } from "@/lib/crypto";

// Records one page visit. Only wired into the landing page (`/`) for now —
// see CUSTOMIZATION_GUIDE.md "방문자 통계" for how to track other pages.
// visitorHash's daily rotation means "unique visitors" can only be computed
// accurately WITHIN a single day (see prisma/schema.prisma PageVisit note).
export async function recordPageVisit(path: string, ip: string): Promise<void> {
  try {
    await prisma.pageVisit.create({
      data: { path, visitorHash: hashIp(ip) },
    });
  } catch (err) {
    // Never let analytics break the page itself.
    console.error("[analytics] recordPageVisit failed:", err);
  }
}

// "오늘"은 한국 시간(KST, UTC+9) 기준 달력 날짜로 고정한다 — 로컬 개발 환경(Windows,
// KST)과 Vercel 프로덕션(기본 UTC) 서버 타임존이 다르기 때문에, Date의 local-time
// 메서드(setHours/getDate 등)에 의존하면 환경에 따라 자정 경계가 어긋난다. 한국이
// DST를 쓰지 않으므로 UTC+9 고정 오프셋으로 계산하는 게 항상 안전하다.
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

function kstDateKey(date: Date): string {
  return new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

// UTC instant corresponding to KST midnight, `daysAgo` days before today (KST).
function kstMidnightUtc(daysAgo: number): Date {
  const nowKst = new Date(Date.now() + KST_OFFSET_MS);
  const y = nowKst.getUTCFullYear();
  const m = nowKst.getUTCMonth();
  const d = nowKst.getUTCDate() - daysAgo;
  return new Date(Date.UTC(y, m, d) - KST_OFFSET_MS);
}

export async function getVisitorStats() {
  const today = kstMidnightUtc(0);

  const [todayRows, todayUniqueHashes, allTimeTotal] = await Promise.all([
    prisma.pageVisit.count({ where: { visitedAt: { gte: today } } }),
    prisma.pageVisit.findMany({
      where: { visitedAt: { gte: today } },
      select: { visitorHash: true },
      distinct: ["visitorHash"],
    }),
    prisma.pageVisit.count(),
  ]);

  const fourteenDaysAgo = kstMidnightUtc(13);

  const recentVisits = await prisma.pageVisit.findMany({
    where: { visitedAt: { gte: fourteenDaysAgo } },
    select: { visitedAt: true, visitorHash: true },
  });

  const byDay = new Map<string, { views: number; visitors: Set<string> }>();
  for (const v of recentVisits) {
    const key = kstDateKey(v.visitedAt);
    if (!byDay.has(key)) byDay.set(key, { views: 0, visitors: new Set() });
    const entry = byDay.get(key)!;
    entry.views += 1;
    entry.visitors.add(v.visitorHash);
  }

  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const dayStart = kstMidnightUtc(13 - i);
    const key = kstDateKey(dayStart);
    const entry = byDay.get(key);
    return { date: key, views: entry?.views ?? 0, uniqueVisitors: entry?.visitors.size ?? 0 };
  });

  return {
    todayUniqueVisitors: todayUniqueHashes.length,
    todayPageViews: todayRows,
    allTimePageViews: allTimeTotal,
    last14Days,
  };
}
