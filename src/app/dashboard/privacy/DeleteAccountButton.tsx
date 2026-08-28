"use client";

import { useActionState, useState } from "react";
import { deleteAccountAction, type FormState } from "../actions";

export default function DeleteAccountButton() {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(deleteAccountAction, {} as FormState);

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/40"
      >
        계정 및 모든 데이터 삭제
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-2">
      <p className="text-sm font-medium text-red-800">
        정말 삭제하시겠습니까? 계정, 의료정보, QR코드, 열람 이력이 모두 즉시 삭제되며 되돌릴 수 없습니다.
      </p>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/20 transition hover:bg-red-700 disabled:opacity-50"
        >
          {pending ? "삭제 중..." : "네, 삭제합니다"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold"
        >
          취소
        </button>
      </div>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
