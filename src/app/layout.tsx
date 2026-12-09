import type { Metadata, Viewport } from "next";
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
    // 애드센스 사이트 소유 확인용 (광고 스크립트 없이도 소유 확인이 되도록 메타태그로 둔다)
    ...(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID
      ? { "google-adsense-account": process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID }
      : {}),
    ...(process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION
      ? { "naver-site-verification": process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION }
      : {}),
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
  // PWA — 카드 소유자가 로그인해서 정보를 관리하는 대시보드를 "홈 화면에 추가"해서
  // 앱처럼 쓸 수 있게 함. QR 스캔(/e/[token])은 응급상황에 스캔하는 사람이 아무것도
  // 설치할 필요가 없어야 해서 이 대상이 아니다 — CUSTOMIZATION_GUIDE.md 참고.
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#4338ca",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/*
        AdSense 라이브러리는 공개 콘텐츠 페이지(랜딩, /guide, /about)에서만
        src/components/ads/AdSenseScript.tsx로 불러온다. 로그인·대시보드·카드·
        QR 스캔(/e/[token]) 화면에는 광고 스크립트가 실리지 않는다.
        AdSense 대시보드의 "자동 광고"는 계속 꺼 둘 것.
      */}
      <head>
        {/* PWA 설치 지원 — "홈 화면에 추가"로 앱처럼 쓸 수 있게 함 */}
        <Script id="sw-register" strategy="afterInteractive">
          {`if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js'); }`}
        </Script>
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Script
    src="https://www.googletagmanager.com/gtag/js?id=G-HYFRKT0YRD"
    strategy="afterInteractive"
  />
  <Script id="ga4-init" strategy="afterInteractive">
    {`
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-HYFRKT0YRD');
    `}
  </Script>  
      </body>
      
    </html>
  );
}
