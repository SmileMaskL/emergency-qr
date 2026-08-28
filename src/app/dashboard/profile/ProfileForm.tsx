"use client";

import { useActionState } from "react";
import { ShieldCheck, KeyRound, Save } from "lucide-react";
import { updateProfileAction, type FormState } from "../actions";

const initialState: FormState = {};

export type ProfileDefaults = {
  displayName: string;
  bloodType: string;
  allergies: string;
  medications: string;
  keyConditions: string;
  contact1Name: string;
  contact1Phone: string;
  contact2Name: string;
  contact2Phone: string;
  guardianContact: string;
  fullHistory: string;
  doctorInfo: string;
  insurance: string;
};

export default function ProfileForm({ defaults }: { defaults: ProfileDefaults }) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <section className="surface-card space-y-3 p-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <h2 className="font-bold">1단계 정보 — 누구나 스캔 시 바로 확인 (PIN 불필요)</h2>
        </div>
        <p className="text-xs text-[var(--muted)]">
          응급상황에서 발견자·구급대원이 즉시 알아야 할 최소한의 정보만 넣어주세요.
        </p>
        <Field label="카드에 표시할 이름" name="displayName" defaultValue={defaults.displayName} required />
        <Field label="혈액형 (예: A+)" name="bloodType" defaultValue={defaults.bloodType} />
        <Field label="알레르기" name="allergies" defaultValue={defaults.allergies} textarea />
        <Field label="복용 중인 약물" name="medications" defaultValue={defaults.medications} textarea />
        <Field label="주요 지병 (예: 당뇨, 뇌전증, 심장질환)" name="keyConditions" defaultValue={defaults.keyConditions} textarea />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="비상연락처 1 - 이름" name="contact1Name" defaultValue={defaults.contact1Name} />
          <Field label="비상연락처 1 - 전화번호" name="contact1Phone" defaultValue={defaults.contact1Phone} />
          <Field label="비상연락처 2 - 이름" name="contact2Name" defaultValue={defaults.contact2Name} />
          <Field label="비상연락처 2 - 전화번호" name="contact2Phone" defaultValue={defaults.contact2Phone} />
        </div>
        <Field label="법정대리인 연락처 (미성년자인 경우)" name="guardianContact" defaultValue={defaults.guardianContact} />
      </section>

      <section className="surface-card space-y-3 p-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
            <KeyRound className="h-4 w-4" />
          </span>
          <h2 className="font-bold">2단계 정보 — PIN 입력 후에만 확인 가능</h2>
        </div>
        <p className="text-xs text-[var(--muted)]">
          상세 병력 등 더 민감한 정보입니다. PIN은 보안·QR 관리 메뉴에서 발급하세요.
        </p>
        <Field label="상세 병력 / 특이사항" name="fullHistory" defaultValue={defaults.fullHistory} textarea rows={5} />
        <Field label="담당 의료진 정보" name="doctorInfo" defaultValue={defaults.doctorInfo} />
        <Field label="보험/의료 ID 정보" name="insurance" defaultValue={defaults.insurance} />
      </section>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-400">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-400">
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        <Save className="h-4 w-4" />
        {pending ? "저장 중..." : "저장"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required,
  textarea,
  rows = 2,
}: {
  label: string;
  name: string;
  defaultValue: string;
  required?: boolean;
  textarea?: boolean;
  rows?: number;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      {textarea ? (
        <textarea
          name={name}
          defaultValue={defaultValue}
          rows={rows}
          required={required}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
        />
      ) : (
        <input
          name={name}
          defaultValue={defaultValue}
          required={required}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
        />
      )}
    </label>
  );
}
