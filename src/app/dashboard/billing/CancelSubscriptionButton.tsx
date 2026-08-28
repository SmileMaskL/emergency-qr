"use client";

import { useActionState } from "react";
import { cancelSubscriptionAction, type FormState } from "../actions";

export default function CancelSubscriptionButton() {
  const [state, formAction, pending] = useActionState(cancelSubscriptionAction, {} as FormState);
  return (
    <form action={formAction} className="space-y-2">
      <button
        type="submit"
        disabled={pending}
        className="surface-card surface-card--hover rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
      >
        {pending ? "처리 중..." : "구독 취소"}
      </button>
      {state.success && <p className="text-xs text-[var(--muted)]">{state.success}</p>}
    </form>
  );
}
