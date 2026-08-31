import { History, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";

export default async function HistoryPage() {
  const user = await requireUser();
  const card = await prisma.emergencyCard.findUnique({ where: { userId: user.id } });
  const logs = card
    ? await prisma.accessLog.findMany({
        where: { cardId: card.id },
        orderBy: { accessedAt: "desc" },
        take: 100,
      })
    : [];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">열람 이력</h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--muted)]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          누가 봤는지(IP 원문)는 저장되지 않습니다 — 언제, 어떤 단계(1/2)를 열람했는지만 기록됩니다.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="surface-card flex flex-col items-center gap-2 p-12 text-center">
          <History className="h-8 w-8 text-[var(--muted)]" />
          <p className="text-sm text-[var(--muted)]">아직 열람 기록이 없습니다.</p>
        </div>
      ) : (
        <div className="surface-card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-[var(--background)] text-left text-[var(--muted)]">
              <tr>
                <th className="px-5 py-3 font-medium">시각</th>
                <th className="px-5 py-3 font-medium">단계</th>
                <th className="px-5 py-3 font-medium">기기 정보</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t border-[var(--border)]">
                  <td className="px-5 py-3">{log.accessedAt.toLocaleString("ko-KR")}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        log.tier === 2
                          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "bg-[var(--background)] text-[var(--muted)]"
                      }`}
                    >
                      {log.tier === 2 ? "2단계 (PIN 입력됨)" : "1단계 (기본정보)"}
                    </span>
                  </td>
                  <td className="max-w-xs truncate px-5 py-3 text-[var(--muted)]">
                    {log.userAgent ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 space-y-4">
        <AdSenseSlot />
        <CoupangBanner />
      </div>
    </div>
  );
}
