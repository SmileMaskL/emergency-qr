"use client";

import { useActionState } from "react";
import {
  setPinAction,
  removePinAction,
  rotateTokenAction,
  toggleCardActiveAction,
  toggleNotifyAction,
  unlinkTelegramAction,
  type FormState,
} from "../actions";

const secondaryBtn =
  "surface-card surface-card--hover rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50";

export function SetPinButton({ hasPin }: { hasPin: boolean }) {
  const [state, formAction, pending] = useActionState(setPinAction, {} as FormState & { pin?: string });

  return (
    <form action={formAction} className="space-y-2">
      <button
        type="submit"
        disabled={pending}
        className="btn-primary rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {pending ? "생성 중..." : hasPin ? "PIN 재발급" : "PIN 발급"}
      </button>
      {state.pin && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
          새 PIN: <span className="font-mono text-lg font-bold">{state.pin}</span>
          <br />이 화면을 벗어나면 다시 볼 수 없습니다. 꼭 기록해 두세요.
        </p>
      )}
    </form>
  );
}

export function RemovePinButton() {
  const [state, formAction, pending] = useActionState(removePinAction, {} as FormState);
  return (
    <form action={formAction} className="space-y-2">
      <button type="submit" disabled={pending} className={secondaryBtn}>
        PIN 제거 (2단계 정보 비공개)
      </button>
      {state.success && <p className="text-xs text-[var(--muted)]">{state.success}</p>}
    </form>
  );
}

export function RotateTokenButton() {
  const [state, formAction, pending] = useActionState(rotateTokenAction, {} as FormState);
  return (
    <form action={formAction} className="space-y-2">
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/20 transition hover:bg-red-700 disabled:opacity-50"
      >
        {pending ? "재발급 중..." : "QR코드 재발급 (기존 QR 즉시 무효화)"}
      </button>
      {state.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-400">
          {state.success}
        </p>
      )}
    </form>
  );
}

export function ToggleActiveButton({ active }: { active: boolean }) {
  const [, formAction, pending] = useActionState(toggleCardActiveAction, {} as FormState);
  return (
    <form action={formAction}>
      <button type="submit" disabled={pending} className={secondaryBtn}>
        {active ? "카드 비활성화" : "카드 활성화"}
      </button>
    </form>
  );
}

export function ToggleNotifyButton({ enabled }: { enabled: boolean }) {
  const [, formAction, pending] = useActionState(toggleNotifyAction, {} as FormState);
  return (
    <form action={formAction}>
      <button type="submit" disabled={pending} className={secondaryBtn}>
        {enabled ? "접근 알림 끄기" : "접근 알림 켜기"}
      </button>
    </form>
  );
}

export function UnlinkTelegramButton() {
  const [state, formAction, pending] = useActionState(unlinkTelegramAction, {} as FormState);
  return (
    <form action={formAction} className="space-y-2">
      <button type="submit" disabled={pending} className={secondaryBtn}>
        텔레그램 연동 해제
      </button>
      {state.success && <p className="text-xs text-[var(--muted)]">{state.success}</p>}
    </form>
  );
}
