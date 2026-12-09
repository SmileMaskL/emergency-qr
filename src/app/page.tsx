import Link from "next/link";
import {
  ShieldCheck,
  Layers,
  QrCode,
  Bell,
  Lock,
  Printer,
  Smartphone,
  Nfc,
  ArrowRight,
} from "lucide-react";
import { recordPageVisit } from "@/lib/analytics";
import { getClientIp } from "@/lib/request-ip";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";
import AdSenseScript from "@/components/ads/AdSenseScript";
import { guides } from "@/content/guides";

export default async function LandingPage() {
  await recordPageVisit("/", await getClientIp());
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "응급의료 QR카드",
    url: siteUrl,
    applicationCategory: "HealthApplication",
    operatingSystem: "Web",
    description:
      "QR코드 하나로 혈액형, 알레르기, 복용약, 비상연락처를 응급상황에서 안전하게 공유하는 응급 의료정보 카드 서비스.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    inLanguage: "ko-KR",
  };

  return (
    <main className="bg-hero-gradient flex-1">
      <AdSenseScript />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-16 sm:pt-24">
        {/* Hero */}
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              응급상황 대비 디지털 신분증
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              QR 하나로,
              <br />
              <span className="bg-gradient-to-r from-red-600 to-rose-500 bg-clip-text text-transparent">
                응급상황에서 나를 살리는 정보
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--muted)]">
              지병, 복용약, 알레르기, 비상연락처를 QR코드·인쇄카드·휴대폰 잠금화면에
              담아두세요. 어린이, 성인, 노인 누구나 각자의 이유로 필요한 정보입니다.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white"
              >
                무료로 카드 만들기
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="surface-card surface-card--hover inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                로그인
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[var(--border)] pt-6 sm:max-w-md">
              <Stat value="0원" label="가입 비용" />
              <Stat value="2단계" label="정보 공개 등급" />
              <Stat value="AES-256" label="필드 암호화" />
            </dl>
          </div>

          <div className="surface-card relative mx-auto w-full max-w-sm p-6">
            <div className="flex items-center gap-2 rounded-xl bg-[var(--brand-soft)] px-3 py-2 text-red-700 dark:text-red-400">
              <ShieldCheck className="h-4 w-4" />
              <span className="text-xs font-bold">EMERGENCY MEDICAL INFO</span>
            </div>
            <p className="mt-4 text-lg font-bold">홍길동</p>
            <div className="mt-3 space-y-2.5 text-sm">
              <PreviewRow label="혈액형" value="A+" />
              <PreviewRow label="알레르기" value="페니실린" emphasize />
              <PreviewRow label="복용약" value="인슐린" />
              <PreviewRow label="비상연락처" value="010-1234-5678" />
            </div>
            <div className="mt-5 flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)] py-6">
              <QrCode className="h-16 w-16 text-[var(--muted)]" strokeWidth={1.2} />
            </div>
            <p className="mt-3 text-center text-[11px] text-[var(--muted)]">
              스캔하면 이 화면이 바로 열립니다 · 로그인 불필요
            </p>
          </div>
        </div>

        {/* Problem -> Solution grid */}
        <div className="mt-28">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">
            &quot;생명과 직결된 실용성&quot; — 진짜 빈틈을 채웁니다
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-[var(--muted)]">
            흔한 QR 의료정보 아이디어의 두 가지 약점, 개인정보 불안과 스캔 습관 부재를
            실제로 해결한 기능들입니다.
          </p>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Feature
              icon={QrCode}
              title="토큰 기반 QR"
              desc="QR에는 정보가 아니라 언제든 폐기 가능한 링크만 담겨서, 유출돼도 즉시 재발급으로 무효화할 수 있습니다."
            />
            <Feature
              icon={Lock}
              title="AES-256 암호화"
              desc="혈액형부터 상세 병력까지 모든 의료정보 필드는 암호화되어 저장되고, 평문으로는 절대 남지 않습니다."
            />
            <Feature
              icon={Layers}
              title="열람 등급 분리"
              desc="혈액형·알레르기·비상연락처는 누구나, 상세 병력은 6자리 PIN을 입력한 사람만 볼 수 있습니다."
            />
            <Feature
              icon={Bell}
              title="접근 알림"
              desc="누군가 카드를 스캔하는 순간 소유자에게 알림이 가고, 대시보드에서 전체 열람 이력을 확인할 수 있습니다."
            />
            <Feature
              icon={Printer}
              title="스캔 없이도 보이는 카드"
              desc="인쇄 카드에는 QR과 별개로 핵심 정보가 글자로도 인쇄돼, 스캔할 줄 몰라도 한눈에 확인됩니다."
            />
            <Feature
              icon={Smartphone}
              title="잠금화면 배경"
              desc="휴대폰 잠금화면 배경으로 만들어두면, 잠금 해제 없이도 응급정보가 바로 보입니다."
            />
          </div>
        </div>

        {/* How it works */}
        <div className="surface-card mt-24 grid gap-8 p-8 sm:p-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">
              How it works
            </span>
            <h3 className="mt-2 text-2xl font-bold">3분이면 카드가 만들어집니다</h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              가입, 정보 입력, QR/카드 발급까지 별도 앱 설치 없이 웹에서 끝납니다.
            </p>
          </div>
          <ol className="space-y-5">
            <Step n={1} title="가입 & 동의" desc="일반 약관과 민감정보(건강정보) 동의를 각각 별도로 받습니다." />
            <Step n={2} title="응급정보 입력" desc="혈액형·알레르기·복용약·비상연락처, 그리고 상세 병력을 입력합니다." />
            <Step n={3} title="QR·카드·NFC 발급" desc="바로 QR코드, 인쇄용 카드, 잠금화면 이미지가 만들어집니다." />
          </ol>
        </div>

        {/* Guides — 공개 콘텐츠 */}
        <div className="mt-24">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">응급 의료정보 가이드</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-[var(--muted)]">
            카드에 무엇을 적어야 하는지, 휴대폰 잠금화면 설정법, 가족을 위한 활용법까지 정리했습니다.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <Link key={g.slug} href={`/guide/${g.slug}`} className="surface-card surface-card--hover block p-5">
                <h3 className="font-bold leading-snug">{g.title}</h3>
                <p className="mt-1.5 line-clamp-3 text-sm text-[var(--muted)]">{g.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="surface-card mt-16 flex flex-col items-center gap-4 p-10 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h3 className="text-xl font-bold">지금 무료로 응급 카드를 만들어보세요</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              신용카드 등록 없이, 3분이면 충분합니다.
            </p>
          </div>
          <Link
            href="/register"
            className="btn-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white"
          >
            <Nfc className="h-4 w-4" />
            무료로 시작하기
          </Link>
        </div>

        {/* Ads — landing page only, never on /dashboard or /e/[token]. See
            CUSTOMIZATION_GUIDE.md "광고(AdSense/쿠팡 파트너스)". Both render
            nothing until their env vars are configured. */}
        <div className="mt-16 space-y-6">
          <AdSenseSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID ?? ""} />
          <CoupangBanner />
        </div>

        <footer className="mt-16 border-t border-[var(--border)] pt-6 text-center text-xs text-[var(--muted)]">
          <Link href="/guide" className="underline">
            가이드
          </Link>
          {" · "}
          <Link href="/about" className="underline">
            소개
          </Link>
          {" · "}
          <Link href="/privacy" className="underline">
            개인정보처리방침
          </Link>
        </footer>
      </div>
    </main>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-lg font-extrabold">{value}</p>
      <p className="mt-0.5 text-xs text-[var(--muted)]">{label}</p>
    </div>
  );
}

function PreviewRow({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-0 last:pb-0">
      <span className="text-xs text-[var(--muted)]">{label}</span>
      <span className={emphasize ? "font-bold text-red-600 dark:text-red-400" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}

function Feature({
  icon: Icon,
  title,
  desc,
}: {
  icon: typeof QrCode;
  title: string;
  desc: string;
}) {
  return (
    <div className="surface-card surface-card--hover p-6">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>
      <h3 className="mt-4 font-bold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{desc}</p>
    </div>
  );
}

function Step({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-bold text-white">
        {n}
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-sm text-[var(--muted)]">{desc}</p>
      </div>
    </li>
  );
}
