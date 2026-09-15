import { NextRequest, NextResponse } from "next/server";

// Vercel Cron이 매일 한 번 호출 (vercel.json "crons" 참고). 빙/네이버에는
// IndexNow 프로토콜로 "이 URL들이 바뀌었다"고 알린다(공식 프로토콜, 인증은
// 아래 키 파일 공개만으로 충분).
//
// 구글은 대상에서 뺐다 — google.com/ping?sitemap=...은 2023년 6월에 이미
// 공식 폐지돼 지금은 404만 돌려준다(직접 호출해서 확인함,
// https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping
// 참고). 구글 쪽은 sitemap.ts의 각 항목에 실제 변경일 기준 lastModified를
// 정확히 채워주는 것이 지금 구글의 공식 권장 방식이다(현재는 없음 — 이
// 페이지들의 콘텐츠가 바뀔 때 추가할 것). 사람이 서치콘솔에 로그인해서
// 눌러야 하는 "URL 검사 → 색인 생성 요청"은 계정 자동화가 필요해 이용약관
// 위반 소지가 있고, 반복 요청한다고 색인이 더 빨라지지도 않아서 자동화하지
// 않는다.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://emergency-medical-qr.vercel.app").replace(/\/$/, "");

  // sitemap.ts와 같은 공개 페이지 목록(로그인/대시보드/개인 QR 페이지는 제외).
  const urls = [`${siteUrl}/`, `${siteUrl}/register`, `${siteUrl}/login`];

  const INDEXNOW_KEY = "01ec85683c5b34f2b748d607eb12cbbc";
  const results: Record<string, unknown> = {};

  try {
    const host = new URL(siteUrl).host;
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${siteUrl}/${INDEXNOW_KEY}.txt`,
        urlList: urls,
      }),
    });
    results.indexnow = { status: res.status, ok: res.status === 200 || res.status === 202 };
  } catch (e) {
    results.indexnow = { ok: false, error: e instanceof Error ? e.message : String(e) };
  }

  return NextResponse.json({ urls, results });
}
