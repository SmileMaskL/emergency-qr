import Link from "next/link";
import { ShieldCheck } from "lucide-react";

// 공개 콘텐츠 페이지(/guide, /about, 랜딩)에서 함께 쓰는 상단 메뉴와 하단 링크.
export function PublicHeader() {
  return (
    <header className="border-b border-[var(--border)]">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="inline-flex items-center gap-2 font-bold">
          <ShieldCheck className="h-5 w-5 text-red-600" />
          응급의료 QR카드
        </Link>
        <nav className="flex gap-4 text-sm text-[var(--muted)]">
          <Link href="/guide" className="hover:underline">
            가이드
          </Link>
          <Link href="/about" className="hover:underline">
            소개
          </Link>
          <Link href="/register" className="font-semibold text-[var(--accent)] hover:underline">
            카드 만들기
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] pt-6 pb-10 text-center text-xs text-[var(--muted)]">
      <p>
        이 사이트의 글은 응급상황 대비를 위한 일반 정보이며 의료 진단이나 치료를 대신하지 않습니다.
        응급상황에서는 먼저 119에 신고하세요.
      </p>
      <p className="mt-3 space-x-3">
        <Link href="/guide" className="underline">
          가이드
        </Link>
        <Link href="/about" className="underline">
          소개
        </Link>
        <Link href="/privacy" className="underline">
          개인정보처리방침
        </Link>
      </p>
    </footer>
  );
}
