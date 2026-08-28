import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const TITLE = "응급의료 QR카드 - 응급상황 대비 디지털 신분증";
const DESCRIPTION =
  "QR코드 하나로 혈액형, 알레르기, 복용약, 비상연락처를 응급상황에서 안전하게 공유하세요. " +
  "개인정보는 암호화 저장되고 QR에는 데이터가 직접 담기지 않아 언제든 재발급할 수 있습니다. " +
  "무료로 시작하는 응급 의료정보 카드.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s | 응급의료 QR카드" },
  description: DESCRIPTION,
  keywords: [
    "응급의료 QR카드",
    "응급 의료정보",
    "의료 QR코드",
    "알레르기 팔찌",
    "응급 비상연락처",
    "지병 정보 공유",
    "의료정보 카드",
    "emergency medical ID",
    "medical QR code",
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: "응급의료 QR카드",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
  alternates: { canonical: SITE_URL },
  // Naver Search Advisor / Google Search Console 소유 확인 메타태그.
  // 실제 값은 각 도구에서 발급받은 뒤 Vercel 환경변수로 설정 —
  // CUSTOMIZATION_GUIDE.md "검색엔진 등록(SEO)" 참고.
  other: {
    ...(process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION
      ? { "naver-site-verification": process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION }
      : {}),
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
};

const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/*
        AdSense's library loads site-wide (Google requires this for the
        domain to verify/serve ads at all), but actual <ins class="adsbygoogle">
        ad slots are ONLY placed on the landing page (src/app/page.tsx) — see
        CUSTOMIZATION_GUIDE.md "광고(AdSense/쿠팡 파트너스)" for why this
        matters (health-data pages must never carry ads) and the "자동 광고"
        setting you must turn OFF in the AdSense dashboard so Google doesn't
        auto-inject ads onto /dashboard or /e/[token] on its own.
      */}
      <head>
        {adsenseClientId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
