"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    PartnersCoupang?: { G: new (config: Record<string, unknown>) => unknown };
  }
}

// Coupang Partners "다이나믹 배너" widget. Unlike a normal ad iframe, Coupang
// ships this as two <script> tags meant to be pasted directly into HTML:
//   <script src="https://ads-partners.coupang.com/g.js"></script>
//   <script>new PartnersCoupang.G({ id, template, trackingCode, width, height })</script>
// React can't execute <script> tags from JSX/innerHTML directly, so this
// creates the script elements imperatively and appends them to a container
// div — that's the part that makes the widget actually render.
//
// 쿠팡 파트너스 이용약관상 아래 문구 고지가 필수입니다 — 지우지 마세요:
// "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
const WIDTH = 680;
const HEIGHT = 140;
const TEMPLATE = "carousel";

export default function CoupangBanner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  const widgetId = process.env.NEXT_PUBLIC_COUPANG_WIDGET_ID;
  const trackingCode = process.env.NEXT_PUBLIC_COUPANG_TRACKING_CODE;

  useEffect(() => {
    if (mounted.current || !containerRef.current || !widgetId || !trackingCode) return;
    mounted.current = true;
    const container = containerRef.current;

    const renderWidget = () => {
      if (!window.PartnersCoupang) return;
      const inline = document.createElement("script");
      inline.text = `new PartnersCoupang.G(${JSON.stringify({
        id: Number(widgetId),
        template: TEMPLATE,
        trackingCode,
        width: String(WIDTH),
        height: String(HEIGHT),
        tsource: "",
      })});`;
      container.appendChild(inline);
    };

    if (window.PartnersCoupang) {
      renderWidget();
    } else {
      const loader = document.createElement("script");
      loader.src = "https://ads-partners.coupang.com/g.js";
      loader.onload = renderWidget;
      container.appendChild(loader);
    }
  }, [widgetId, trackingCode]);

  if (!widgetId || !trackingCode) return null;

  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={containerRef} style={{ width: WIDTH, maxWidth: "100%", minHeight: HEIGHT }} />
      <p className="text-center text-[11px] text-[var(--muted)]">
        이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
      </p>
    </div>
  );
}
