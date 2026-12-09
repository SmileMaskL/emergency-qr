import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/content/guides";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import AdSenseScript from "@/components/ads/AdSenseScript";

export const metadata: Metadata = {
  title: "응급 의료정보 가이드",
  description:
    "응급 의료정보 카드에 무엇을 적어야 하는지, 휴대폰 잠금화면 설정, 복용약·알레르기 기록법, 가족을 위한 활용법, 개인정보 보호, 발견자가 할 일을 정리한 가이드입니다.",
  alternates: { canonical: "/guide" },
};

export default function GuideIndexPage() {
  return (
    <>
      <AdSenseScript />
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <h1 className="text-3xl font-extrabold">응급 의료정보 가이드</h1>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          응급 카드는 만드는 것보다 &ldquo;무엇을, 어떻게 적어 두느냐&rdquo;가 더 중요합니다. 구급대원과
          의료진이 실제로 필요로 하는 정보, 휴대폰 기본 기능 설정법, 가족을 위한 활용법, 개인정보를
          지키는 방법을 차례로 정리했습니다.
        </p>
        <div className="mt-8 grid gap-4">
          {guides.map((g) => (
            <Link
              key={g.slug}
              href={`/guide/${g.slug}`}
              className="surface-card surface-card--hover block p-5"
            >
              <h2 className="font-bold">{g.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{g.description}</p>
            </Link>
          ))}
        </div>
        <PublicFooter />
      </main>
    </>
  );
}
