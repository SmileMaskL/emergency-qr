import crypto from "crypto";

// The QR/NFC/URL a bystander scans never contains medical data — only this
// token. Rotating it (see /dashboard -> "QR 재발급") invalidates every
// previously printed card/wallpaper/NFC tag instantly, which is the main
// control the owner has if a card is lost, stolen, or posted somewhere public.
export function generateCardToken(): string {
  return crypto.randomBytes(24).toString("hex"); // 48 hex chars, URL-safe
}

export function generatePin(): string {
  // 6-digit numeric PIN for Tier-2 (full history) access, shown once to the owner.
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}
