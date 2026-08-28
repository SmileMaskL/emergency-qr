import Link from "next/link";
import {
  LayoutGrid,
  ClipboardList,
  ShieldCheck,
  History,
  Database,
  Printer,
  Smartphone,
  Nfc,
  LogOut,
  Sparkles,
  BarChart3,
} from "lucide-react";
import { requireUser } from "@/lib/session-guard";
import { logoutAction } from "./actions";

const NAV = [
  { href: "/dashboard", label: "개요", icon: LayoutGrid },
  { href: "/dashboard/profile", label: "의료정보 입력", icon: ClipboardList },
  { href: "/dashboard/security", label: "보안·QR 관리", icon: ShieldCheck },
  { href: "/dashboard/history", label: "열람 이력", icon: History },
  { href: "/dashboard/billing", label: "구독", icon: Sparkles },
  { href: "/dashboard/analytics", label: "방문자 통계", icon: BarChart3 },
  { href: "/dashboard/privacy", label: "내 데이터", icon: Database },
  { href: "/card/print", label: "카드 인쇄", icon: Printer },
  { href: "/card/wallpaper", label: "잠금화면 배경", icon: Smartphone },
  { href: "/card/nfc", label: "NFC 연동", icon: Nfc },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="bg-hero-gradient flex-1">
      <div className="mx-auto flex w-full max-w-6xl gap-6 px-4 py-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="surface-card sticky top-6 p-4">
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-2 pb-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-bold text-white">
                {user.name.slice(0, 1)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}님</p>
                <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
              </div>
            </div>

            <nav className="mt-3 space-y-1">
              {NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <form action={logoutAction} className="mt-3 border-t border-[var(--border)] pt-3">
              <button className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40">
                <LogOut className="h-4 w-4" />
                로그아웃
              </button>
            </form>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="mb-4 flex items-center justify-between lg:hidden">
            <div>
              <p className="text-sm text-[var(--muted)]">안녕하세요,</p>
              <p className="font-semibold">{user.name}님</p>
            </div>
            <form action={logoutAction}>
              <button className="text-sm text-[var(--muted)] underline">로그아웃</button>
            </form>
          </header>

          <nav className="mb-6 flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3 text-sm lg:hidden">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 rounded-full px-3 py-1.5 text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
