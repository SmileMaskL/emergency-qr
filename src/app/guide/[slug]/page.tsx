import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type Block, getGuide, guides } from "@/content/guides";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import AdSenseScript from "@/components/ads/AdSenseScript";
import AdSenseSlot from "@/components/ads/AdSenseSlot";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guide/${guide.slug}` },
    openGraph: { type: "article", title: guide.title, description: guide.description },
  };
}

export default async function GuidePage({ params }: Params) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.date,
    dateModified: guide.updated ?? guide.date,
    inLanguage: "ko-KR",
    author: { "@type": "Person", name: "SmileMaskL" },
    mainEntityOfPage: `${siteUrl}/guide/${guide.slug}`,
  };
  const related = guide.related
    .map((s) => getGuide(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <>
      <AdSenseScript />
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <nav className="text-xs text-[var(--muted)]">
          <Link href="/" className="hover:underline">
            홈
          </Link>{" "}
          ›{" "}
          <Link href="/guide" className="hover:underline">
            가이드
          </Link>
        </nav>
        <article className="mt-4 leading-relaxed">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{guide.title}</h1>
          <p className="mt-2 text-xs text-[var(--muted)]">
            작성 {guide.date}
            {guide.updated && guide.updated !== guide.date ? ` · 수정 ${guide.updated}` : ""} · SmileMaskL
          </p>

          <div className="surface-card mt-6 p-5">
            <p className="text-sm font-bold">한눈에 보기</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {guide.summary.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            {guide.body.map((b, i) => (
              <GuideBlock key={i} block={b} />
            ))}
          </div>

          <div className="surface-card mt-10 flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">
              정리한 정보를 QR·인쇄 카드·잠금화면 이미지로 바로 만들어 보세요. 가입은 무료입니다.
            </p>
            <Link
              href="/register"
              className="btn-primary shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              무료로 카드 만들기
            </Link>
          </div>

          {related.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-bold">함께 읽으면 좋은 글</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/guide/${r.slug}`} className="text-[var(--accent)] hover:underline">
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <div className="mt-10">
          <AdSenseSlot />
        </div>
        <PublicFooter />
      </main>
    </>
  );
}

function GuideBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p className="mt-4">{block.text}</p>;
    case "h2":
      return <h2 className="mt-10 border-t border-[var(--border)] pt-6 text-xl font-bold">{block.text}</h2>;
    case "h3":
      return <h3 className="mt-6 font-bold">{block.text}</h3>;
    case "ul":
      return (
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          {block.items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-3 list-decimal space-y-1.5 pl-5">
          {block.items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th key={h} className="border border-[var(--border)] bg-[var(--accent-soft)] px-3 py-2 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((c, j) => (
                    <td key={j} className="border border-[var(--border)] px-3 py-2 align-top">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {block.caption && <p className="mt-1.5 text-xs text-[var(--muted)]">{block.caption}</p>}
        </div>
      );
    case "tip":
      return (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm dark:border-red-900/50 dark:bg-red-950/30">
          <p className="font-bold">{block.title}</p>
          <p className="mt-1">{block.text}</p>
        </div>
      );
  }
}
