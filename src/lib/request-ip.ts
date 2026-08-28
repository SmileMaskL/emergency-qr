import { headers } from "next/headers";

// Best-effort client IP extraction behind a reverse proxy / platform load
// balancer (Vercel, nginx, etc. set x-forwarded-for). Never trusted for
// security decisions beyond rate limiting — only ever stored hashed
// (see src/lib/crypto.ts hashIp).
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = h.get("x-real-ip");
  if (real) return real;
  return "unknown";
}
