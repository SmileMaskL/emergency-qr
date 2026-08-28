"use client";

import { useState } from "react";

type Tier2Data = {
  fullHistory: string;
  doctorInfo: string;
  insurance: string;
};

export default function Tier2Unlock({ token }: { token: string }) {
  const [pin, setPin] = useState("");
  const [data, setData] = useState<Tier2Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/e/${token}/tier2`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.status === 429) {
        setError("시도 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요.");
        return;
      }
      if (!res.ok) {
        setError("PIN이 올바르지 않습니다.");
        return;
      }
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }

  if (data) {
    return (
      <div className="mt-4 space-y-2 rounded-lg border border-neutral-300 bg-neutral-50 p-4 text-sm">
        <Row label="상세 병력" value={data.fullHistory} />
        <Row label="담당 의료진" value={data.doctorInfo} />
        <Row label="보험/의료 ID" value={data.insurance} />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-2">
      <label className="text-sm">
        <span className="mb-1 block text-neutral-600">2단계(상세정보) PIN</span>
        <input
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          placeholder="6자리 숫자"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </label>
      <button
        type="submit"
        disabled={loading || pin.length !== 6}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? "확인 중..." : "상세정보 보기"}
      </button>
      {error && <p className="basis-full text-sm text-red-600">{error}</p>}
    </form>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <p>
      <span className="font-medium">{label}:</span> {value}
    </p>
  );
}
