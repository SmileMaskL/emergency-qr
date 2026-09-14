"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";

export default function LicenseActivation({ buyUrl }: { buyUrl: string }) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function activate() {
    if (!key.trim()) {
      setError("라이선스 키를 입력해주세요.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/activate-license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey: key.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "인증에 실패했습니다.");
        return;
      }
      router.refresh();
    } catch {
      setError("인증 중 오류가 발생했습니다. 인터넷 연결을 확인해주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <a
        href={buyUrl}
        target="_blank"
        rel="noopener"
        className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white"
      >
        Pro 구독하기 (Gumroad)
      </a>
      <p className="text-xs text-[var(--muted)]">
        구독 후 Gumroad가 이메일로 보내주는 라이선스 키를 아래에 붙여넣으면 Pro가 즉시 활성화됩니다.
      </p>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX"
            className="w-full rounded-xl border border-[var(--border)] bg-transparent py-2.5 pl-9 pr-3 text-sm"
          />
        </div>
        <button
          onClick={activate}
          disabled={loading}
          className="surface-card surface-card--hover rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
        >
          {loading ? "확인 중..." : "활성화"}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
