import type { Metadata } from "next";
import Link from "next/link";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

export const metadata: Metadata = {
  title: "서비스 소개",
  description:
    "응급의료 QR카드를 만든 이유, 개인정보를 지키는 설계 원칙, 광고 운영 원칙, 문의 방법을 안내합니다.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 leading-relaxed">
        <h1 className="text-3xl font-extrabold">서비스 소개</h1>

        <h2 className="mt-8 text-xl font-bold">왜 만들었나요?</h2>
        <p className="mt-3">
          응급실에서 의료진이 가장 먼저 묻는 것은 &ldquo;알레르기가 있나요, 드시는 약이 있나요&rdquo;입니다.
          하지만 의식을 잃었거나 말하기 어려운 상황이라면 그 질문에 답할 수 없습니다. 응급의료 QR카드는
          이 답을 미리 적어 두고, 지갑 속 카드·휴대폰 잠금화면·QR코드 어디서든 발견한 사람이 바로 볼 수
          있게 하려고 만든 무료 서비스입니다.
        </p>

        <h2 className="mt-8 text-xl font-bold">개인정보를 지키는 설계</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>QR에는 의료정보가 아니라 언제든 폐기할 수 있는 링크만 담깁니다. 분실하면 재발급으로 이전 QR을 즉시 무효화할 수 있습니다.</li>
          <li>모든 의료정보 항목은 암호화해 저장합니다.</li>
          <li>누구나 볼 수 있는 1단계 정보와 PIN을 입력해야 보이는 2단계 정보를 나눕니다.</li>
          <li>카드가 스캔되면 소유자에게 알림이 가고, 열람 이력을 확인할 수 있습니다.</li>
          <li>카드 열람 화면과 개인 대시보드는 검색엔진에 노출되지 않습니다.</li>
        </ul>

        <h2 className="mt-8 text-xl font-bold">가이드 콘텐츠 작성 원칙</h2>
        <p className="mt-3">
          <Link href="/guide" className="text-[var(--accent)] underline">
            응급 의료정보 가이드
          </Link>
          는 응급상황 대비에 필요한 일반 정보를 정리한 글입니다. 공공기관 안내와 휴대폰 제조사의 공식
          기능 설명을 바탕으로 작성하며, 진단이나 치료에 관한 판단은 항상 의료진에게 맡기도록 안내합니다.
          내용이 바뀌면 글을 고치고 수정일을 표시합니다.
        </p>

        <h2 className="mt-8 text-xl font-bold">광고 운영 원칙</h2>
        <p className="mt-3">
          서비스 운영비를 위해 첫 화면과 가이드 글 같은 공개 콘텐츠 페이지에 한해 Google 광고를 게재할
          수 있습니다. 카드 열람 화면, 대시보드, 인쇄·잠금화면 카드, 로그인·가입 화면에는 Google 광고를
          표시하지 않습니다.
        </p>

        <h2 className="mt-8 text-xl font-bold">문의</h2>
        <p className="mt-3">
          오류 제보와 문의는{" "}
          <a
            href="https://github.com/SmileMaskL/emergency-qr/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] underline"
          >
            GitHub 이슈
          </a>
          로 남겨 주세요. 개인정보 관련 요청은{" "}
          <Link href="/privacy" className="text-[var(--accent)] underline">
            개인정보처리방침
          </Link>
          의 안내를 따릅니다.
        </p>

        <PublicFooter />
      </main>
    </>
  );
}
