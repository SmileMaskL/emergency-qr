import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

// Server-component guard: redirects to /login if there's no valid session,
// otherwise returns the logged-in user row. Used at the top of every
// /dashboard and /card page instead of Next.js middleware, so each page
// stays a simple, readable server component.
export async function requireUser() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/login");

  return user;
}
