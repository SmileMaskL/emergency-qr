"use client";

import { useEffect } from "react";

// Route-level error boundary. Logs to the browser console with enough detail
// to copy straight into ERROR_LOG.md (see the template at the bottom of that
// file) and shows the user a non-technical fallback instead of a blank page.
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(
      `[ERROR_LOG candidate] ${new Date().toISOString()} — ${error.message}`,
      error
    );
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="text-lg font-semibold">문제가 발생했습니다.</p>
      <p className="mt-2 text-sm text-neutral-500">
        브라우저 개발자 도구(F12) 콘솔에 기록된 에러 메시지를 ERROR_LOG.md 형식에 맞춰
        기록해 두면 원인을 추적하기 쉽습니다.
      </p>
      <button
        onClick={reset}
        className="mt-4 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
      >
        다시 시도
      </button>
    </main>
  );
}
