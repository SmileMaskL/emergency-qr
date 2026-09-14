import { Sparkles, Check } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session-guard";
import { PRO_PLAN_PRICE_KRW, GUMROAD_BUY_URL } from "@/lib/gumroad";
import LicenseActivation from "./LicenseActivation";
import ManageOnGumroad from "./ManageOnGumroad";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";

export default async function BillingPage() {
  const user = await requireUser();

  const subscription = await prisma.subscription.findUnique({ where: { userId: user.id } });

  // status "canceled" still counts as Pro until currentPeriodEnd passes —
  // 해지해도 이미 결제한 기간까지는 계속 이용 가능.
  const isPro =
    subscription?.plan === "pro" &&
    !!subscription.currentPeriodEnd &&
    subscription.currentPeriodEnd > new Date();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">구독</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          결제는 Gumroad를 통해 안전하게 처리됩니다. 카드 정보는 이 서버를 거치지 않습니다.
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
                {subscription?.status === "canceled" ? "구독 취소됨 · " : ""}
                {subscription?.currentPeriodEnd?.toLocaleDateString("ko-KR")}까지 유효
              </p>
            </div>
          </div>
          {subscription?.status !== "canceled" && <ManageOnGumroad />}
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
            <LicenseActivation buyUrl={GUMROAD_BUY_URL} />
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
