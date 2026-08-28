import Link from "next/link";
import { requireUser } from "@/lib/session-guard";
import { logoutAction } from "./actions";

const NAV = [
  { href: "/dashboard", label: "개요" },
  { href: "/dashboard/profile", label: "의료정보 입력" },
  { href: "/dashboard/security", label: "보안·QR 관리" },
  { href: "/dashboard/history", label: "열람 이력" },
  { href: "/dashboard/privacy", label: "내 데이터" },
  { href: "/card/print", label: "카드 인쇄" },
  { href: "/card/wallpaper", label: "잠금화면 배경" },
  { href: "/card/nfc", label: "NFC 연동" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-neutral-500">안녕하세요,</p>
          <p className="font-semibold">{user.name}님</p>
        </div>
        <form action={logoutAction}>
          <button className="text-sm text-neutral-500 underline">로그아웃</button>
        </form>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3 text-sm">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-full px-3 py-1.5 text-neutral-600 hover:bg-neutral-100"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <main>{children}</main>
    </div>
  );
}
