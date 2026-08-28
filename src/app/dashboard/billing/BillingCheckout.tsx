"use client";

import { useState } from "react";
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";
import { CreditCard } from "lucide-react";

export default function BillingCheckout({
  clientKey,
  customerKey,
  customerEmail,
  customerName,
}: {
  clientKey: string;
  customerKey: string;
  customerEmail: string;
  customerName: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startCheckout() {
    setLoading(true);
    setError(null);
    try {
      const tossPayments = await loadTossPayments(clientKey);
      const payment = tossPayments.payment({ customerKey });
      const origin = window.location.origin;

      await payment.requestBillingAuth({
        method: "CARD",
        successUrl: `${origin}/api/billing/success`,
        failUrl: `${origin}/dashboard/billing?error=1`,
        customerEmail,
        customerName,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "결제창을 여는 중 오류가 발생했습니다.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        onClick={startCheckout}
        disabled={loading}
        className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        <CreditCard className="h-4 w-4" />
        {loading ? "결제창 여는 중..." : "Pro 시작하기 (테스트 결제)"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
