"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="print:hidden rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
    >
      인쇄하기
    </button>
  );
}
