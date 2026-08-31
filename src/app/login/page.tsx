"use client";

import { useActionState } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { loginAction, type LoginState } from "./actions";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <main className="bg-hero-gradient flex flex-1 items-center justify-center px-4 py-14">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <LogIn className="h-5 w-5" />
          </span>
          <h1 className="mt-3 text-2xl font-bold">로그인</h1>
        </div>

        <form action={formAction} className="surface-card space-y-4 p-6 sm:p-8">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">이메일</span>
            <input
              name="email"
              type="email"
              required
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">비밀번호</span>
            <input
              name="password"
              type="password"
              required
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </label>

          {state.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-400">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="btn-primary w-full rounded-xl px-4 py-3 font-semibold text-white disabled:opacity-50"
          >
            {pending ? "로그인 중..." : "로그인"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          계정이 없으신가요?{" "}
          <Link href="/register" className="font-semibold text-[var(--accent)] hover:underline">
            회원가입
          </Link>
        </p>

        <div className="mt-6 space-y-4">
          <AdSenseSlot />
          <CoupangBanner />
        </div>
      </div>
    </main>
  );
}
