"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { UserPlus, ShieldCheck } from "lucide-react";
import AdSenseSlot from "@/components/ads/AdSenseSlot";
import CoupangBanner from "@/components/ads/CoupangBanner";
import { registerAction, type RegisterState } from "./actions";
import {
  GENERAL_CONSENT_TEXT,
  SENSITIVE_CONSENT_TEXT,
  PUBLIC_VIEW_CONSENT_TEXT,
  GUARDIAN_CONSENT_TEXT,
  PRIVACY_CONTACT_NOTICE,
} from "@/lib/consent-text";

const initialState: RegisterState = {};

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const [isMinor, setIsMinor] = useState(false);

  return (
    <main className="bg-hero-gradient flex-1 px-4 py-14">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <UserPlus className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold">회원가입</h1>
            <p className="text-sm text-[var(--muted)]">
              응급 의료정보 카드를 만들려면 먼저 계정을 만들어 주세요.
            </p>
          </div>
        </div>

        <form action={formAction} className="surface-card space-y-6 p-6 sm:p-8">
          <div className="space-y-3">
            <Field label="이름" name="name" type="text" required />
            <Field label="이메일" name="email" type="email" required />
            <Field label="비밀번호 (8자 이상)" name="password" type="password" required minLength={8} />
          </div>

          <ConsentBlock name="generalConsent" text={GENERAL_CONSENT_TEXT} />
          <ConsentBlock name="sensitiveConsent" text={SENSITIVE_CONSENT_TEXT} />
          <ConsentBlock name="publicViewConsent" text={PUBLIC_VIEW_CONSENT_TEXT} />

          <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                name="isMinor"
                checked={isMinor}
                onChange={(e) => setIsMinor(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              만 14세 미만 아동의 정보를 등록합니다
            </label>

            {isMinor && (
              <div className="mt-3 space-y-3 border-t border-[var(--border)] pt-3">
                <pre className="whitespace-pre-wrap text-xs text-[var(--muted)]">
                  {GUARDIAN_CONSENT_TEXT}
                </pre>
                <Field label="법정대리인 이름" name="guardianName" type="text" />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="guardianConsent" className="h-4 w-4 accent-[var(--accent)]" />
                  법정대리인으로서 위 내용에 동의합니다 (필수)
                </label>
              </div>
            )}
          </div>

          {state.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-400">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-white disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            {pending ? "가입 중..." : "가입하고 카드 만들기"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          이미 계정이 있으신가요?{" "}
          <Link href="/login" className="font-semibold text-[var(--accent)] hover:underline">
            로그인
          </Link>
        </p>

        <p className="mt-4 text-center text-xs text-[var(--muted)]">{PRIVACY_CONTACT_NOTICE}</p>

        <div className="mt-6 space-y-4">
          <AdSenseSlot />
          <CoupangBanner />
        </div>
      </div>
    </main>
  );
}

function Field(props: {
  label: string;
  name: string;
  type: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{props.label}</span>
      <input
        name={props.name}
        type={props.type}
        required={props.required}
        minLength={props.minLength}
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
      />
    </label>
  );
}

function ConsentBlock({ name, text }: { name: string; text: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
      <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-[var(--muted)]">
        {text}
      </pre>
      <label className="mt-3 flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name={name} required className="h-4 w-4 accent-[var(--accent)]" />
        위 내용에 동의합니다 (필수)
      </label>
    </div>
  );
}
