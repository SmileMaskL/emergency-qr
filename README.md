# 응급의료 QR카드 (emergency-medical-qr)

QR코드/NFC/휴대폰 잠금화면 하나로 지병·복용약·알레르기·비상연락처를 응급상황에서
안전하게 공유하는 서비스입니다.

**배포 주소**: https://emergency-medical-qr.vercel.app (Vercel Hobby 무료 티어 +
Neon Postgres 무료 티어, `master` 브랜치에 푸시하면 자동 배포됨)

## 왜 이 프로젝트인가

"응급상황 대비 디지털 신분증" 아이디어는 두 가지 뻔한 약점이 있습니다 — (1) 의료정보라는
민감정보를 다루는 개인정보보호 리스크, (2) 발견자가 QR을 스캔하는 습관이 없어 실효성이
낮다는 점. 이 프로젝트는 그 두 가지를 코드 수준에서 실제로 풀어봤다는 게 핵심입니다.

**개인정보 보호**
- QR/NFC/링크에는 의료정보가 직접 담기지 않고 무작위 토큰만 담김 → 언제든 재발급(폐기) 가능
- 모든 의료정보 필드는 AES-256-GCM으로 암호화 저장 (`src/lib/crypto.ts`)
- 회원가입 시 민감정보(건강정보) 동의를 일반 약관과 **별도로** 받음 (개인정보보호법 제23조 대응)
- 공개 정보를 1단계(누구나)/2단계(PIN 필요)로 분리
- 카드가 열람될 때마다 소유자에게 자동 알림
- 데이터 다운로드(열람권)·계정 삭제(파기권) 셀프서비스 제공

**QR 스캔 습관 부재 대응**
- 인쇄용 카드에 QR과 별개로 핵심 정보를 글자로도 인쇄 (`/card/print`)
- 휴대폰 잠금화면 배경 이미지 생성 — 잠금 해제 없이도 정보 노출 (`/card/wallpaper`)
- NFC 태그 연동 가이드 — 스캔보다 직관적인 "태그만 대면 열림" 방식 (`/card/nfc`)

## 기술 스택

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Prisma 6.19.3 (Postgres, Neon 무료
티어) · jose(JWT) 기반 커스텀 세션 인증 · bcryptjs · qrcode

## 시작하기

이 저장소를 새로 clone했다면 `.env`는 git에 포함되어 있지 않으므로 직접 만들어야 합니다.
`.env.example`을 복사해서 `.env`로 만들고, [Neon](https://neon.tech)에서 무료 Postgres
프로젝트를 만들어 연결 문자열(`DATABASE_URL`, `DIRECT_URL`)을 채워 넣으세요 — 자세한 안내는
[CUSTOMIZATION_GUIDE.md](CUSTOMIZATION_GUIDE.md) 1번 참고.

```bash
npm install
npx prisma migrate dev   # 최초 1회, DB에 테이블 생성
npm run dev
```

> **Windows PowerShell에서 `npm install`이 "스크립트를 실행할 수 없습니다"로 실패한다면**:
> PowerShell 기본 보안 정책 때문입니다(코드 문제 아님). 아래 한 줄만 한 번 실행하면
> 해결됩니다 — 자세한 원인은 [ERROR_LOG.md](ERROR_LOG.md) 참고.
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```

http://localhost:3000 접속.

## 문서

- **[CUSTOMIZATION_GUIDE.md](CUSTOMIZATION_GUIDE.md)** — 무엇을 고치려면 어느 파일을 건드려야
  하는지 정리한 지도. 배포 전 체크리스트도 여기 있습니다.
- **[ERROR_LOG.md](ERROR_LOG.md)** — 개발/실행 중 발생한 에러와 원인·해결 기록. 새로 에러를
  만나면 이 문서에 추가하세요.
- **[BUSINESS_MODEL.md](BUSINESS_MODEL.md)** — 수익 구조(구독/실물상품/B2B)와, 원래 아이디어의
  약점(개인정보 불안·QR 스캔 습관 부재)을 정면돌파하는 홍보 전략.

## 테스트

```bash
npm run smoke   # 서버가 떠 있는 상태에서, 회원가입부터 QR 열람까지 전체 플로우 자동 점검
```

---
<!-- cross-links -->
**👉 바로 사용하기: https://smilemaskl.github.io/emergency-qr/**

같은 운영자의 다른 무료 도구: [연봉 실수령액·퇴직금 계산기](https://smilemaskl.github.io/) · [정부지원금 마감임박 모음(지원금헌터)](https://smilemaskl.github.io/benefit-hunter/) · [PixelBatch 사진 일괄 줄이기](https://smilemaskl.github.io/pixelbatch/) · [PulseGuard PC 감시](https://smilemaskl.github.io/PulseGuard/)
