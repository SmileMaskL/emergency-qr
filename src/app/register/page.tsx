"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerAction, type RegisterState } from "./actions";
import {
  GENERAL_CONSENT_TEXT,
  SENSITIVE_CONSENT_TEXT,
  PUBLIC_VIEW_CONSENT_TEXT,
  GUARDIAN_CONSENT_TEXT,
} from "@/lib/consent-text";

const initialState: RegisterState = {};

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const [isMinor, setIsMinor] = useState(false);

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-10">
      <h1 className="text-2xl font-bold">회원가입</h1>
      <p className="mt-1 text-sm text-neutral-500">
        응급 의료정보 카드를 만들려면 먼저 계정을 만들어 주세요.
      </p>

      <form action={formAction} className="mt-8 space-y-6">
        <div className="space-y-3">
          <Field label="이름" name="name" type="text" required />
          <Field label="이메일" name="email" type="email" required />
          <Field label="비밀번호 (8자 이상)" name="password" type="password" required minLength={8} />
        </div>

        <ConsentBlock name="generalConsent" text={GENERAL_CONSENT_TEXT} />
        <ConsentBlock name="sensitiveConsent" text={SENSITIVE_CONSENT_TEXT} />
        <ConsentBlock name="publicViewConsent" text={PUBLIC_VIEW_CONSENT_TEXT} />

        <div className="rounded-lg border border-neutral-200 p-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="isMinor"
              checked={isMinor}
              onChange={(e) => setIsMinor(e.target.checked)}
              className="h-4 w-4"
            />
            만 14세 미만 아동의 정보를 등록합니다
          </label>

          {isMinor && (
            <div className="mt-3 space-y-3 border-t border-neutral-100 pt-3">
              <pre className="whitespace-pre-wrap text-xs text-neutral-500">
                {GUARDIAN_CONSENT_TEXT}
              </pre>
              <Field label="법정대리인 이름" name="guardianName" type="text" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="guardianConsent" className="h-4 w-4" />
                법정대리인으로서 위 내용에 동의합니다 (필수)
              </label>
            </div>
          )}
        </div>

        {state.error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 font-medium text-white disabled:opacity-50"
        >
          {pending ? "가입 중..." : "가입하고 카드 만들기"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="font-medium text-neutral-900 underline">
          로그인
        </Link>
      </p>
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
      <span className="mb-1 block font-medium text-neutral-700">{props.label}</span>
      <input
        name={props.name}
        type={props.type}
        required={props.required}
        minLength={props.minLength}
        className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
      />
    </label>
  );
}

function ConsentBlock({ name, text }: { name: string; text: string }) {
  return (
    <div className="rounded-lg border border-neutral-200 p-4">
      <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-neutral-600">
        {text}
      </pre>
      <label className="mt-3 flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name={name} required className="h-4 w-4" />
        위 내용에 동의합니다 (필수)
      </label>
    </div>
  );
}
