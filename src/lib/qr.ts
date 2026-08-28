import QRCode from "qrcode";

export function cardUrl(token: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base}/e/${token}`;
}

export async function cardQrDataUrl(token: string): Promise<string> {
  return QRCode.toDataURL(cardUrl(token), {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 320,
  });
}
