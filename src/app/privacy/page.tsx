export const metadata = {
  title: "개인정보처리방침",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-sm leading-relaxed">
      <h1 className="text-2xl font-bold">개인정보처리방침</h1>
      <p className="mt-2 text-[var(--muted)]">시행일자: 2026-09-15</p>

      <section className="mt-8 space-y-2">
        <h2 className="text-lg font-bold">1. 수집하는 개인정보 항목</h2>
        <p>
          <b>일반 정보(필수)</b>: 이메일, 이름, 비밀번호(해시 저장)
        </p>
        <p>
          <b>건강정보(민감정보, 별도 동의)</b>: 혈액형, 알레르기, 복용 약물, 지병, 상세 병력,
          담당 의료진 정보, 비상연락처 — 응급상황 대응 목적으로만 수집하며, 회원가입 시
          일반 동의와 별도의 체크박스로 명시적 동의를 받습니다. 개인정보보호법 제23조에 따라
          민감정보로 분류되어 관리됩니다.
        </p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">2. 수집 목적</h2>
        <p>회원 식별, 응급 의료정보 카드 발급·관리, 응급상황 시 제3자(발견자·구급대원 등)에게 정보 제공.</p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">3. 보유 및 이용 기간</h2>
        <p>회원 탈퇴 또는 프로필 삭제 시 지체 없이 파기합니다. 관계 법령에 따라 보존 의무가 있는 경우 해당 기간 동안만 보관합니다.</p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">4. 개인정보의 파기 절차 및 방법</h2>
        <p>파기 사유가 발생한 개인정보는 지체 없이 파기합니다.</p>
        <ul className="list-disc pl-5">
          <li>전자적 파일 형태: 복구·재생이 불가능한 방법으로 영구 삭제</li>
          <li>종이 문서 형태: 본 서비스는 종이 문서로 개인정보를 보관하지 않습니다.</li>
        </ul>
        <p>건강정보(민감정보)는 AES-256 방식으로 암호화되어 저장되며, 평문으로 저장되지 않습니다.</p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">5. 제3자 제공</h2>
        <p>
          회원의 계정 정보를 외부에 판매·제공하지 않습니다. 건강정보는 이용자가 발급한
          QR코드/링크를 통해 접근한 사람에게만, 이용자가 설정한 공개 범위(1단계/2단계) 내에서
          화면에 표시되며 저장·다운로드 형태로 제공되지 않습니다.
        </p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">6. 개인정보 처리 위탁 및 국외 이전</h2>
        <p>서비스 운영을 위해 아래 업체에 개인정보 처리 업무를 위탁하고 있으며, 이 중 일부는 국외에서 처리됩니다.</p>
        <ul className="list-disc pl-5">
          <li>Vercel Inc. (애플리케이션 호스팅/실행 — 미국 소재)</li>
          <li>Neon Inc. (데이터베이스 호스팅 — 클라우드 인프라, 프로젝트 설정 리전)</li>
          <li>Resend (Pro 회원 대상 접근 알림 이메일 발송, 해당 시 — 미국 소재)</li>
          <li>Telegram (이용자가 직접 연동을 선택한 경우에만, 접근 알림 발송용)</li>
          <li>Toss Payments (구독 결제 처리 — 국내 소재, 국외 이전 아님)</li>
        </ul>
        <p className="text-[var(--muted)]">
          위 업체들은 각 서비스의 자체 보안 기준에 따라 정보를 처리하며, 본 서비스가 직접
          개인정보를 판매하거나 광고 목적으로 제공하지 않습니다.
        </p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">7. 쿠키(Cookie)</h2>
        <p>로그인 상태 유지를 위한 세션 쿠키(emq_session)만 사용하며, 광고/추적 목적의 제3자 쿠키는 사용하지 않습니다.</p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">8. 개인정보의 안전성 확보조치</h2>
        <p>개인정보보호법에 따라 다음과 같은 안전성 확보조치를 시행합니다.</p>
        <ul className="list-disc pl-5">
          <li>개인정보(특히 건강정보)에 대한 접근 권한을 최소한의 인원으로 제한</li>
          <li>비밀번호 해시 저장, 건강정보 AES-256 암호화 저장</li>
          <li>세션 기반 인증(JWT)으로 접근 통제, 응급정보 화면(/e/[token])·대시보드는 검색엔진 크롤링 차단</li>
          <li>1인 운영 체계로서, 서비스 제공업체(Vercel·Neon 등)의 자체 보안 인프라를 함께 이용</li>
        </ul>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">9. 이용자 권리</h2>
        <p>
          이용자는 개인정보 수집·이용에 동의하지 않을 권리가 있으며, 다만 필수 항목에 동의하지
          않는 경우 회원가입 및 서비스 이용이 제한될 수 있습니다. 언제든 자신의 개인정보에 대한
          열람·정정·삭제·처리정지를 요구할 수 있습니다. 로그인 후 대시보드의{" "}
          <a href="/dashboard/privacy" className="text-[var(--accent)] underline">
            내 데이터
          </a>{" "}
          메뉴에서 직접 다운로드·삭제할 수 있습니다.
        </p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">10. 만 14세 미만 아동의 정보</h2>
        <p>만 14세 미만 아동의 정보를 등록하는 경우, 개인정보보호법 제22조 제6항에 따라 법정대리인의 동의가 필요합니다.</p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">11. 개인정보 처리방침의 변경</h2>
        <p>
          법령이나 서비스 변경사항을 반영하기 위해 개인정보 처리방침이 개정될 수 있으며,
          개정 시 이 페이지를 통해 변경 내용과 시행일을 사전에 공개합니다. 중요한 변경(수집 항목
          추가, 목적 변경 등)이 있는 경우 회원에게 재동의를 받습니다.
        </p>
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="text-lg font-bold">12. 문의 및 개인정보 보호책임자</h2>
        <p>운영자: SmileMaskL · 이메일: blackhole826@nate.com</p>
        <p className="text-[var(--muted)]">
          개인정보 침해 관련 상담: 개인정보보호위원회(privacy.go.kr, 국번없이 182) ·
          개인정보분쟁조정위원회(1833-6972) · 경찰청 사이버범죄 신고시스템(182)
        </p>
      </section>
    </main>
  );
}
