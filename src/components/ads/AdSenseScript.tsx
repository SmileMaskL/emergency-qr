import Script from "next/script";

// AdSense 라이브러리 로더. 2026-12-09부터 루트 레이아웃이 아니라 "공개 콘텐츠
// 페이지"(랜딩, /guide, /about)에서만 불러온다.
//
// 애드센스가 이 사이트를 "게시자 콘텐츠가 없는 화면에 Google 게재 광고"로 반려했다.
// 로그인·가입 폼, 대시보드, 카드 인쇄/NFC, QR 스캔 화면(/e/[token])처럼 글이 없는
// 기능 화면에 광고 스크립트가 실리지 않도록, 스크립트 자체를 그 화면들에서 뺀다.
// (사이트 소유 확인은 layout.tsx의 google-adsense-account 메타태그로 유지된다.)
export default function AdSenseScript() {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  if (!clientId) return null;
  return (
    <Script
      id="adsbygoogle-loader"
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
