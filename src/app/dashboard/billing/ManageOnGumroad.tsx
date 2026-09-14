// 실제 결제/해지는 Gumroad가 처리하므로, 이 앱 안에서 "취소" 버튼으로 직접
// 청구를 멈추지 않는다 — Gumroad 구매 내역(라이브러리) 페이지에서 사용자가
// 직접 구독을 관리하도록 안내만 한다. 해지해도 이미 낸 기간까지는 이 앱의
// 재확인 크론이 그대로 Pro를 유지한다(Gumroad의 subscription_cancelled_at은
// "다음 결제 안 함"이지 "지금 끊음"이 아니기 때문).
export default function ManageOnGumroad() {
  return (
    <a
      href="https://app.gumroad.com/library"
      target="_blank"
      rel="noopener"
      className="surface-card surface-card--hover inline-block rounded-xl px-4 py-2.5 text-sm font-semibold"
    >
      Gumroad에서 구독 관리/해지하기
    </a>
  );
}
