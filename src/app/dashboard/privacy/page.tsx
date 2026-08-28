import { requireUser } from "@/lib/session-guard";
import DeleteAccountButton from "./DeleteAccountButton";

export default async function PrivacyPage() {
  await requireUser();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">내 데이터</h1>

      <section className="space-y-3 rounded-xl border border-neutral-200 p-4">
        <h2 className="font-semibold">데이터 다운로드 (개인정보보호법 제35조 열람권)</h2>
        <p className="text-sm text-neutral-500">
          저장된 모든 정보를 복호화된 JSON 파일로 내려받습니다.
        </p>
        <a
          href="/api/export"
          className="inline-block rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
        >
          내 데이터 다운로드
        </a>
      </section>

      <section className="space-y-3 rounded-xl border border-red-200 bg-red-50/40 p-4">
        <h2 className="font-semibold text-red-800">계정 삭제 (개인정보보호법 제36·37조)</h2>
        <p className="text-sm text-red-700">
          계정을 삭제하면 의료정보, QR코드, 열람 이력이 지체 없이 완전히 파기됩니다.
        </p>
        <DeleteAccountButton />
      </section>
    </div>
  );
}
