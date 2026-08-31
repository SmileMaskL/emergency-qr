import { Users, Eye, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/session-guard";
import { getVisitorStats } from "@/lib/analytics";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";

export default async function AnalyticsPage() {
  await requireUser();
  const stats = await getVisitorStats();

  const maxViews = Math.max(1, ...stats.last14Days.map((d) => d.views));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">방문자 통계</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          랜딩페이지(첫 화면) 기준 방문 기록입니다. IP는 저장하지 않고 날짜별로 회전하는
          해시만 사용해서, &quot;오늘 몇 명이 왔는지&quot;는 정확하지만 같은 사람을 여러 날에
          걸쳐 추적하지는 못합니다(의도된 설계).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Users} label="오늘 방문자 (순)" value={`${stats.todayUniqueVisitors.toLocaleString()}명`} />
        <Stat icon={Eye} label="오늘 조회수" value={`${stats.todayPageViews.toLocaleString()}회`} />
        <Stat icon={TrendingUp} label="누적 조회수(전체 기간)" value={`${stats.allTimePageViews.toLocaleString()}회`} />
      </div>

      <div className="surface-card p-6">
        <h2 className="mb-4 font-bold">최근 14일</h2>
        <div className="space-y-2">
          {stats.last14Days.map((day) => (
            <div key={day.date} className="flex items-center gap-3 text-sm">
              <span className="w-20 shrink-0 text-[var(--muted)]">
                {day.date.slice(5).replace("-", "/")}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--background)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)]"
                  style={{ width: `${(day.views / maxViews) * 100}%` }}
                />
              </div>
              <span className="w-24 shrink-0 text-right text-[var(--muted)]">
                조회 {day.views} · 방문 {day.uniqueVisitors}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <AdSenseSlot />
        <CoupangBanner />
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="surface-card p-4">
      <Icon className="h-4 w-4 text-[var(--accent)]" />
      <p className="mt-2 text-lg font-bold">{value}</p>
      <p className="text-xs text-[var(--muted)]">{label}</p>
    </div>
  );
}
