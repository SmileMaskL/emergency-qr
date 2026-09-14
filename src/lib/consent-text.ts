// Consent text shown at signup. Bump CONSENT_VERSION whenever the wording
// below changes materially — Consent.consentVersion records which version a
// user agreed to (PIPA 개인정보 처리방침 변경 시 재동의 원칙).
//
// IMPORTANT: this is a template drafted to follow the STRUCTURE Korean PIPA
// disclosures typically require (수집 항목/목적/보유기간/제3자 제공/처리위탁/
// 이용자 권리 등), not legal advice, and not reviewed by a lawyer. It is
// almost certainly missing details specific to your actual operation
// (사업자 정보, 개인정보 보호책임자 연락처 등). Before real users sign up,
// have a lawyer review and complete it — see CUSTOMIZATION_GUIDE.md
// section 4 "법률 검토가 필요한 부분".

export const CONSENT_VERSION = "1.2.0";

export const GENERAL_CONSENT_TEXT = `
[이용약관 및 개인정보 처리방침 동의] (필수)

1. 수집 항목: 이메일, 이름, 비밀번호(해시 저장)
2. 수집 목적: 회원 식별, 서비스 제공(응급 의료정보 카드 발급 및 관리)
3. 보유 기간: 회원 탈퇴 시 지체 없이 파기 (단, 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보존)
4. 제3자 제공: 없습니다. 회원의 계정 정보를 외부에 판매·제공하지 않습니다.
5. 개인정보 처리 위탁: 서비스 운영을 위해 아래 업체에 인프라 운영 업무를 위탁하고 있습니다.
   - Vercel Inc. (애플리케이션 호스팅/실행)
   - Neon Inc. (데이터베이스 호스팅)
   - Resend (Pro 회원 대상 접근 알림 이메일 발송, 해당 시)
6. 이용자는 개인정보 수집·이용에 동의하지 않을 권리가 있으며, 동의하지 않을 경우 회원가입이 제한됩니다.
7. 이용자는 개인정보보호법에 따라 언제든 자신의 개인정보에 대한 열람·정정·삭제·처리정지를 요구할 수 있으며,
   대시보드의 "내 데이터" 메뉴에서 직접 다운로드·삭제할 수 있습니다.
8. 파기 시 전자파일은 복구 불가능한 방법으로 영구 삭제합니다. 비밀번호는 해시로만 저장됩니다.
9. 전체 개인정보처리방침(안전성 확보조치, 처리방침 변경 절차 등 포함)은 /privacy 페이지에서 확인할 수 있습니다.
`.trim();

// PIPA(개인정보보호법) 제23조 — 건강에 관한 정보는 "민감정보"로서 일반 개인정보와
// 별도로, 명시적으로 동의를 받아야 한다. 이 텍스트는 일반 약관과 절대 하나의
// 체크박스로 묶지 않는다 (src/app/register 페이지 참고).
export const SENSITIVE_CONSENT_TEXT = `
[민감정보(건강정보) 수집·이용 동의] (필수, 일반 동의와 별도)

1. 수집 항목: 혈액형, 알레르기, 복용 약물, 지병(주요 질환), 상세 병력, 담당 의료진 정보 등 건강에 관한 정보
2. 수집 목적: 응급상황 발생 시 발견자·구급대원 등 제3자에게 신속한 응급 대응을 위한 정보 제공
3. 보유 기간: 회원 탈퇴 또는 프로필 삭제 시 즉시 파기
4. 저장 방식: 모든 건강정보 항목은 AES-256 방식으로 암호화되어 저장되며, 평문으로 저장되지 않습니다.
5. 제3자 제공: 이용자가 발급한 QR코드/링크를 통해 접근한 사람에게만, 이용자가 설정한 공개 범위(1단계/2단계)
   내에서 화면에 표시됩니다 — 저장·다운로드 형태로 제3자에게 제공되지 않습니다.
6. 본 항목은 일반 개인정보와 별도로 동의를 받으며, 동의하지 않을 경우 응급 의료정보 카드 기능을 이용할 수 없습니다.
7. 동의는 언제든 철회할 수 있으며, 철회 시 카드가 즉시 비활성화됩니다.
`.trim();

export const PUBLIC_VIEW_CONSENT_TEXT = `
[응급정보 공개 범위 동의] (필수)

발급받은 QR코드/링크를 스캔하는 누구나(로그인 불필요) 아래 "1단계 정보"를 볼 수 있습니다:
혈액형, 알레르기, 복용 약물, 주요 지병, 비상연락처 1·2

"2단계 정보"(상세 병력, 담당 의료진, 보험 정보 등)는 본인이 설정한 6자리 PIN을 입력해야 열람할 수 있습니다.

카드가 열람될 때마다 본인에게 접근 알림이 전송되며, 대시보드에서 전체 열람 이력을 확인할 수 있습니다.
언제든 QR코드를 재발급(기존 QR 즉시 무효화)하거나 카드를 비활성화할 수 있습니다.
`.trim();

export const GUARDIAN_CONSENT_TEXT = `
[만 14세 미만 아동 정보 등록 - 법정대리인 동의] (해당 시 필수)

만 14세 미만 아동의 정보를 등록하는 경우, 개인정보보호법 제22조 제6항에 따라
법정대리인의 동의가 필요합니다. 법정대리인 성명과 연락처를 입력해 주세요.
`.trim();

// 회원가입 동의 화면 하단에 상시 노출되는 안내 — 개인정보 보호책임자 연락처는
// 실제 운영자 정보로 반드시 교체해야 합니다 (지금은 placeholder).
export const PRIVACY_CONTACT_NOTICE = `
개인정보 보호책임자: SmileMaskL / 연락처: blackhole826@nate.com
개인정보 침해 관련 상담이 필요하신 경우 개인정보보호위원회(privacy.go.kr, 국번없이 182)로도 문의하실 수 있습니다.
전체 개인정보처리방침은 /privacy 페이지에서 확인하실 수 있습니다.
`.trim();
