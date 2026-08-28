"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  qrDataUrl: string;
  displayName: string;
  bloodType: string;
  allergies: string;
  contact1Phone: string;
};

// Draws a phone lock-screen-sized PNG (1170x2532, iPhone-safe-ish) with the
// QR code plus the same critical facts in plain text, positioned in the
// lower third — the area usually left empty by lock-screen clocks/widgets.
// The whole point: a bystander sees this WITHOUT unlocking the phone or
// knowing to scan anything, which is the actual gap this project targets.
export default function WallpaperGenerator({
  qrDataUrl,
  displayName,
  bloodType,
  allergies,
  contact1Phone,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1170;
    const H = 2532;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, W, H);

    const panelY = H - 900;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 60, panelY, W - 120, 800, 40);
    ctx.fill();

    ctx.fillStyle = "#b91c1c";
    ctx.font = "bold 48px sans-serif";
    ctx.fillText("⚕ 응급 의료정보", 110, panelY + 90);

    ctx.fillStyle = "#111111";
    ctx.font = "bold 56px sans-serif";
    ctx.fillText(displayName || "이름 미입력", 110, panelY + 170);

    ctx.font = "36px sans-serif";
    let y = panelY + 240;
    const line = (label: string, value: string) => {
      ctx.fillStyle = "#6b7280";
      ctx.fillText(label, 110, y);
      ctx.fillStyle = "#111111";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(value || "-", 300, y);
      ctx.font = "36px sans-serif";
      y += 60;
    };
    line("혈액형", bloodType);
    line("알레르기", allergies || "없음");
    line("비상연락처", contact1Phone);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, W - 60 - 380, panelY + 800 - 60 - 380, 380, 380);
      setReady(true);
    };
    img.src = qrDataUrl;
  }, [qrDataUrl, displayName, bloodType, allergies, contact1Phone]);

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "emergency-lockscreen.png";
    a.click();
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas ref={canvasRef} className="h-[500px] w-auto rounded-xl border border-neutral-300" />
      <button
        onClick={download}
        disabled={!ready}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        잠금화면 이미지 다운로드 (PNG)
      </button>
    </div>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
