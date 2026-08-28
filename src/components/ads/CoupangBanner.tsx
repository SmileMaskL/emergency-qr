// Coupang Partners affiliate banner. Only used on the landing page — see
// CUSTOMIZATION_GUIDE.md "광고(AdSense/쿠팡 파트너스)".
//
// Coupang Partners 가입 후 "위젯 생성"에서 나오는 iframe의 src 값 전체를
// NEXT_PUBLIC_COUPANG_BANNER_SRC에 넣으면 됩니다 (width/height도 같이 확인해서
// 아래 기본값을 맞춰 조정하세요).
//
// 쿠팡 파트너스 이용약관상 아래 문구 고지가 필수입니다 — 지우지 마세요:
// "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
export default function CoupangBanner() {
  const src = process.env.NEXT_PUBLIC_COUPANG_BANNER_SRC;
  if (!src) return null;

  return (
    <div className="mt-4 flex flex-col items-center gap-2">
      <iframe
        src={src}
        width="680"
        height="140"
        // eslint-disable-next-line react/no-unknown-property
        frameBorder="0"
        scrolling="no"
        referrerPolicy="unsafe-url"
        className="max-w-full"
        title="쿠팡 파트너스 광고"
      />
      <p className="text-center text-[11px] text-[var(--muted)]">
        이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
      </p>
    </div>
  );
}
