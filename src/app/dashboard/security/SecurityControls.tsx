"use client";

import { useActionState } from "react";
import {
  setPinAction,
  removePinAction,
  rotateTokenAction,
  toggleCardActiveAction,
  toggleNotifyAction,
  type FormState,
} from "../actions";

export function SetPinButton({ hasPin }: { hasPin: boolean }) {
  const [state, formAction, pending] = useActionState(setPinAction, {} as FormState & { pin?: string });

  return (
    <form action={formAction} className="space-y-2">
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "생성 중..." : hasPin ? "PIN 재발급" : "PIN 발급"}
      </button>
      {state.pin && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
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
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        PIN 제거 (2단계 정보 비공개)
      </button>
      {state.success && <p className="text-xs text-neutral-500">{state.success}</p>}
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
        className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "재발급 중..." : "QR코드 재발급 (기존 QR 즉시 무효화)"}
      </button>
      {state.success && (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">{state.success}</p>
      )}
    </form>
  );
}

export function ToggleActiveButton({ active }: { active: boolean }) {
  const [, formAction, pending] = useActionState(toggleCardActiveAction, {} as FormState);
  return (
    <form action={formAction}>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {active ? "카드 비활성화" : "카드 활성화"}
      </button>
    </form>
  );
}

export function ToggleNotifyButton({ enabled }: { enabled: boolean }) {
  const [, formAction, pending] = useActionState(toggleNotifyAction, {} as FormState);
  return (
    <form action={formAction}>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {enabled ? "접근 알림 끄기" : "접근 알림 켜기"}
      </button>
    </form>
  );
}
