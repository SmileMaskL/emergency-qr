import crypto from "crypto";

// AES-256-GCM field-level encryption for medical data at rest.
// Ciphertext format stored in the DB: base64(iv) + ":" + base64(authTag) + ":" + base64(ciphertext)
// Rationale: this survives Prisma column type changes and lets us re-key later
// (see CUSTOMIZATION_GUIDE.md section 2 "암호화 키 교체(재암호화)") without
// touching schema.

const ALGO = "aes-256-gcm";

function getKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error(
      "ENCRYPTION_KEY must be set to a 64-character hex string (32 bytes). See .env.example."
    );
  }
  return Buffer.from(hex, "hex");
}

export function encryptField(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptField(ciphertext: string | null | undefined): string {
  if (!ciphertext) return "";
  const [ivB64, tagB64, dataB64] = ciphertext.split(":");
  if (!ivB64 || !tagB64 || !dataB64) return "";
  const iv = Buffer.from(ivB64, "base64");
  const authTag = Buffer.from(tagB64, "base64");
  const data = Buffer.from(dataB64, "base64");
  const decipher = crypto.createDecipheriv(ALGO, getKey(), iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
  return decrypted.toString("utf8");
}

// Optional field: encrypt only if a non-empty value was provided.
export function encryptOptional(value: string | null | undefined): string | null {
  if (!value || value.trim() === "") return null;
  return encryptField(value.trim());
}

export function decryptOptional(value: string | null | undefined): string {
  if (!value) return "";
  return decryptField(value);
}

// Daily-rotating salt so AccessLog.ipHash cannot be reversed or correlated
// across days, while still letting us de-duplicate repeat views within a day.
export function hashIp(ip: string): string {
  const seed = process.env.IP_HASH_SALT_SEED ?? "dev-only-fallback-seed";
  const day = new Date().toISOString().slice(0, 10);
  return crypto.createHash("sha256").update(`${seed}:${day}:${ip}`).digest("hex");
}
