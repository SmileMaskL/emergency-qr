"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

// Renders one AdSense ad unit. Used on every page EXCEPT the four that show
// a real person's actual health data — /e/[token], /dashboard/profile,
// /card/print, /card/wallpaper — see CUSTOMIZATION_GUIDE.md
// "광고(AdSense/쿠팡 파트너스)" for why those four must never carry ads
// (AdSense policy risk + trust + first-responder UX, not just preference).
// `slot` defaults to NEXT_PUBLIC_ADSENSE_SLOT_ID so most call sites can just
// write <AdSenseSlot />.
export default function AdSenseSlot({ slot }: { slot?: string } = {}) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const resolvedSlot = slot || process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || "";
  const insRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);

  useEffect(() => {
    if (!clientId || pushed.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch (err) {
      console.error("[adsense] push failed:", err);
    }
  }, [clientId]);

  if (!clientId || !resolvedSlot) return null;

  return (
    <ins
      ref={insRef}
      className="adsbygoogle"
      style={{ display: "block" }}
      data-ad-client={clientId}
      data-ad-slot={resolvedSlot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
