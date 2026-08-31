import { Sparkles, Check, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { generateCustomerKey, PRO_PLAN_PRICE_KRW } from "@/lib/toss";
import BillingCheckout from "./BillingCheckout";
import CancelSubscriptionButton from "./CancelSubscriptionButton";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";

export default async function BillingPage() {
  const user = await requireUser();

  let subscription = await prisma.subscription.findUnique({ where: { userId: user.id } });
  if (!subscription) {
    subscription = await prisma.subscription.create({
      data: { userId: user.id, tossCustomerKey: generateCustomerKey() },
    });
  }

  // status "canceled" still counts as Pro until currentPeriodEnd passes —
  // cancellation stops renewal, it doesn't refund the current period.
  const isPro =
    subscription.plan === "pro" &&
    !!subscription.currentPeriodEnd &&
    subscription.currentPeriodEnd > new Date();

  const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">구독</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          ⚠️ 테스트 모드 — Toss Payments 테스트 키로 연결되어 있어 실제 돈이 청구되지 않습니다.
        </p>
      </div>

      {isPro ? (
        <div className="surface-card space-y-3 p-6">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-bold">Pro 이용 중</h2>
              <p className="text-xs text-[var(--muted)]">
                {subscription.status === "canceled" ? "구독 취소됨 · " : ""}
                {subscription.currentPeriodEnd?.toLocaleDateString("ko-KR")}까지 유효
              </p>
            </div>
          </div>
          {subscription.status !== "canceled" && <CancelSubscriptionButton />}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <PlanCard
            title="Free"
            price="0원"
            features={["QR카드 1개", "1단계(기본) 정보 공개", "열람 알림은 앱 내 로그만"]}
          />
          <PlanCard
            title="Pro"
            price={`${PRO_PLAN_PRICE_KRW.toLocaleString()}원 / 월`}
            highlight
            features={["2단계(상세정보) PIN", "실제 이메일 접근 알림", "QR 무제한 재발급"]}
          >
            {clientKey ? (
              <BillingCheckout
                clientKey={clientKey}
                customerKey={subscription.tossCustomerKey}
                customerEmail={user.email}
                customerName={user.name}
              />
            ) : (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>
                  결제 기능이 아직 설정되지 않았습니다. 관리자는
                  `NEXT_PUBLIC_TOSS_CLIENT_KEY`/`TOSS_SECRET_KEY` 환경변수를 설정하세요
                  (CUSTOMIZATION_GUIDE.md 참고).
                </span>
              </div>
            )}
          </PlanCard>
        </div>
      )}

      <div className="space-y-4">
        <AdSenseSlot />
        <CoupangBanner />
      </div>
    </div>
  );
}

function PlanCard({
  title,
  price,
  features,
  highlight,
  children,
}: {
  title: string;
  price: string;
  features: string[];
  highlight?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`surface-card p-6 ${
        highlight ? "border-[var(--accent)] ring-1 ring-[var(--accent)]" : ""
      }`}
    >
      <h2 className="font-bold">{title}</h2>
      <p className="mt-1 text-2xl font-extrabold">{price}</p>
      <ul className="mt-4 space-y-2 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
