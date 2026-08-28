import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";

export default async function LogsPage() {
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
      <h1 className="mb-1 text-xl font-bold">열람 이력</h1>
      <p className="mb-4 text-sm text-neutral-500">
        누가 봤는지(IP 원문)는 저장되지 않습니다 — 언제, 어떤 단계(1/2)를 열람했는지만 기록됩니다.
      </p>

      {logs.length === 0 ? (
        <p className="text-sm text-neutral-500">아직 열람 기록이 없습니다.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-neutral-500">
              <tr>
                <th className="px-4 py-2">시각</th>
                <th className="px-4 py-2">단계</th>
                <th className="px-4 py-2">기기 정보</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t border-neutral-100">
                  <td className="px-4 py-2">{log.accessedAt.toLocaleString("ko-KR")}</td>
                  <td className="px-4 py-2">
                    {log.tier === 2 ? "2단계 (PIN 입력됨)" : "1단계 (기본정보)"}
                  </td>
                  <td className="max-w-xs truncate px-4 py-2 text-neutral-500">
                    {log.userAgent ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
