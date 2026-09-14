// Gumroad 라이선스 키 기반 구독 결제 헬퍼.
//
// Toss Payments 대신 이 방식을 쓰는 이유: Toss는 라이브 가맹점 키를 받으려면
// 사업자등록증이 필요하지만, Gumroad는 개인 자격으로도 바로 구독 상품을 팔고
// 정산받을 수 있다 (PixelBatch·PulseGuard와 동일한 방식). 실제 결제/해지는
// 전부 Gumroad가 처리하고, 이 앱은 라이선스 키가 "지금 유효한지"만 주기적으로
// 확인한다.
//
// 상품 만들기: Gumroad에서 새 상품 → 종류 "구독(Subscription)" → 가격은
// PRO_PLAN_PRICE_KRW와 맞추기 → 저장 후 실제 permalink를 아래 값에 반영.

export const GUMROAD_PRODUCT_PERMALINK = "emergency-medical-qr-pro"; // 실제 생성 후 교체 필요
export const GUMROAD_BUY_URL = `https://blackhole26.gumroad.com/l/${GUMROAD_PRODUCT_PERMALINK}`;
export const PRO_PLAN_PRICE_KRW = 4900;

type GumroadVerifyResult =
  | { ok: true; active: boolean }
  | { ok: false; reason: "invalid" | "network" };

// subscription_ended_at / subscription_failed_at / subscription_cancelled_at는
// Gumroad가 구독형 상품의 license/verify 응답에 함께 내려주는 필드다.
// cancelled_at은 "다음 결제부터 갱신 안 함"이라 currentPeriodEnd까지는 유효,
// ended_at/failed_at은 실제로 접근을 끊어야 하는 시점이라 즉시 비활성 처리한다.
export async function verifyGumroadLicense(licenseKey: string): Promise<GumroadVerifyResult> {
  const body = new URLSearchParams({
    product_permalink: GUMROAD_PRODUCT_PERMALINK,
    license_key: licenseKey,
    increment_uses_count: "false",
  });

  let res: Response;
  try {
    res = await fetch("https://api.gumroad.com/v2/licenses/verify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
  } catch {
    return { ok: false, reason: "network" };
  }

  const data = await res.json().catch(() => null);
  if (!data || !data.success) {
    return { ok: false, reason: "invalid" };
  }

  const ended = Boolean(data.subscription_ended_at || data.subscription_failed_at);
  return { ok: true, active: !ended };
}
