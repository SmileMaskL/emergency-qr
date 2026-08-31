import { Download, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/session-guard";
import DeleteAccountButton from "./DeleteAccountButton";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";

export default async function PrivacyPage() {
  await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">내 데이터</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">개인정보보호법에 따른 열람·파기권을 셀프로 행사하세요.</p>
      </div>

      <section className="surface-card space-y-3 p-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
            <Download className="h-4 w-4" />
          </span>
          <h2 className="font-bold">데이터 다운로드 (개인정보보호법 제35조 열람권)</h2>
        </div>
        <p className="text-sm text-[var(--muted)]">
          저장된 모든 정보를 복호화된 JSON 파일로 내려받습니다.
        </p>
        <a
          href="/api/export"
          className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Download className="h-4 w-4" />
          내 데이터 다운로드
        </a>
      </section>

      <section className="surface-card space-y-3 border-red-200 bg-red-50/50 p-6 dark:border-red-900/50 dark:bg-red-950/20">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400">
            <Trash2 className="h-4 w-4" />
          </span>
          <h2 className="font-bold text-red-800 dark:text-red-300">계정 삭제 (개인정보보호법 제36·37조)</h2>
        </div>
        <p className="text-sm text-red-700 dark:text-red-400">
          계정을 삭제하면 의료정보, QR코드, 열람 이력이 지체 없이 완전히 파기됩니다.
        </p>
        <DeleteAccountButton />
      </section>

      <div className="space-y-4">
        <AdSenseSlot />
        <CoupangBanner />
      </div>
    </div>
  );
}
