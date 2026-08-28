import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-16">
      <p className="text-sm font-medium text-red-600">응급상황 대비 디지털 신분증</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
        QR 하나로, 응급상황에서 나를 살리는 정보
      </h1>
      <p className="mt-4 text-neutral-600">
        지병, 복용약, 알레르기, 비상연락처를 QR코드/카드/휴대폰 잠금화면에 담아두세요. 어린이,
        성인, 노인 누구나 각자의 이유로 필요한 정보입니다.
      </p>

      <div className="mt-8 flex gap-3">
        <Link href="/register" className="rounded-lg bg-neutral-900 px-5 py-2.5 font-medium text-white">
          무료로 카드 만들기
        </Link>
        <Link href="/login" className="rounded-lg border border-neutral-300 px-5 py-2.5 font-medium">
          로그인
        </Link>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-3">
        <Feature
          title="개인정보는 안전하게"
          desc="QR에는 개인정보가 직접 담기지 않고, 언제든 폐기 가능한 링크만 담깁니다. 모든 의료정보는 암호화 저장되고, 열람 시마다 본인에게 알림이 갑니다."
        />
        <Feature
          title="스캔 안 해도 보이게"
          desc="카드 실물에 핵심 정보를 글자로 인쇄하고, 휴대폰 잠금화면 배경으로도 만들 수 있어 QR을 몰라도 확인 가능합니다."
        />
        <Feature
          title="열람 등급 분리"
          desc="혈액형·알레르기·비상연락처 등 필수 정보는 누구나, 상세 병력은 PIN 입력 후에만 볼 수 있습니다."
        />
      </div>
    </main>
  );
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 p-4">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1.5 text-sm text-neutral-500">{desc}</p>
    </div>
  );
}
