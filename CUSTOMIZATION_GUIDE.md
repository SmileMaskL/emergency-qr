# CUSTOMIZATION_GUIDE

이 문서는 "내가 뭘 고치고 싶은데 어느 파일을 건드려야 하지?"에 바로 답하기 위한
살아있는 지도입니다. 기능을 새로 추가하거나 바꿀 때마다 이 문서도 같이 업데이트하세요.

## 0. 프로젝트 개요

- **무엇**: 응급상황 대비 QR/NFC 기반 의료정보 카드 서비스. 지병·복용약·알레르기·비상연락처를
  암호화 저장하고, QR/NFC/잠금화면으로 공유.
- **스택**: Next.js 16 (App Router) + TypeScript + Tailwind v4 + Prisma 6.19.3 (SQLite 로컬,
  운영은 Postgres 권장) + 커스텀 세션 인증(jose JWT + httpOnly 쿠키, NextAuth 미사용).
- **"단점 해결"이 실제로 어디 구현되어 있는지**:
  - 개인정보 보호: QR에는 토큰만 담김([[#qr-토큰]]) + 필드 암호화([[#암호화]]) + 등급별 공개
    범위([[#tier]]) + 접근 알림([[#알림]]) + 데이터 열람/삭제권([[#privacy]])
  - QR 스캔 습관 부재: 카드 실물 텍스트 인쇄([[#print]]) + 잠금화면 배경 생성([[#wallpaper]]) +
    NFC 태그 연동 가이드([[#nfc]])

### 0.1 무료 인프라의 한계 — "서버가 느릴 때 응급상황에서 괜찮은가"

정직하게 남겨두는 트레이드오프입니다. 무료 클라우드(Vercel Hobby + Neon 무료 Postgres)로
배포하면 비용은 0원이지만, 한동안 트래픽이 없으면 DB가 잠들었다가(auto-suspend) 다음 요청에서
몇 초 정도 깨어나는 지연(cold start)이 있을 수 있습니다. 응급상황에서 이 몇 초조차 없어야
한다면, 이건 유료 "항상 켜짐" 플랜(Neon Launch 플랜 등, 월 몇 달러 수준)으로 넘어가야
해결되는 문제이고, 그건 코드가 아니라 비용을 들이는 결정입니다.

다만 이 리스크는 이미 두 가지 기능으로 상당 부분 상쇄됩니다 — **핵심 정보는 애초에
서버에 의존하지 않도록 설계**되어 있습니다:

- 인쇄 카드([src/app/card/print/page.tsx](src/app/card/print/page.tsx))와 잠금화면
  배경([src/app/card/wallpaper/WallpaperGenerator.tsx](src/app/card/wallpaper/WallpaperGenerator.tsx))은
  한 번 생성되면 그 안에 혈액형·알레르기·비상연락처가 이미 박혀있는 정적 이미지/종이입니다.
  서버가 응답이 늦거나 잠깐 다운되어도 그대로 보입니다.
- QR/NFC 스캔(`/e/[token]`)만 라이브 서버에 의존합니다. 이건 "더 자세한 정보"를 보는
  보조 경로이지, 생명에 직결되는 최소 정보(혈액형/알레르기/연락처)가 걸려있는 유일한
  경로가 아닙니다.

## 1. 환경변수 / 배포 전 필수 교체 항목

파일: [.env](.env) (로컬 전용, git에 커밋 안 됨), [.env.example](.env.example) (커밋됨, 값 없음)

| 변수 | 용도 | 배포 전 해야 할 일 |
|---|---|---|
| `ENCRYPTION_KEY` | 의료정보 필드 AES-256-GCM 암호화 키 | 반드시 새로 생성해서 교체. 재생성 명령은 `.env.example` 주석 참고. **이 키를 잃어버리면 저장된 모든 의료정보를 복호화할 수 없습니다.** 안전한 시크릿 매니저(1Password, AWS Secrets Manager 등)에 백업하세요. |
| `JWT_SECRET` | 로그인 세션 서명 키 | 새로 생성해서 교체. 바꾸면 기존 로그인 세션은 모두 무효화됨(재로그인 필요). |
| `IP_HASH_SALT_SEED` | 접근 로그 IP 해시용 시드 | 새로 생성. |
| `DATABASE_URL` | DB 연결 문자열 | 로컬은 `file:./dev.db`(SQLite). 운영에서는 Postgres 등으로 교체 — [3. DB](#3-db--prisma) 참고. |
| `NEXT_PUBLIC_APP_URL` | QR코드에 인코딩될 기준 URL | 실제 배포 도메인(예: `https://your-domain.com`)으로 변경. **이걸 안 바꾸면 운영 QR이 localhost를 가리킵니다.** |

## 2. 암호화 키 교체(재암호화)가 필요할 때

파일: [src/lib/crypto.ts](src/lib/crypto.ts)

`ENCRYPTION_KEY`를 교체하면 기존에 암호화되어 저장된 모든 `*Enc` 컬럼(`MedicalProfile` 테이블,
[prisma/schema.prisma](prisma/schema.prisma) 참고)을 옛날 키로 복호화 → 새 키로 재암호화하는
1회성 스크립트를 직접 작성해서 돌려야 합니다. `encryptField`/`decryptField` 함수를 그대로
재사용하면 됩니다 (구키로 decrypt, `ENCRYPTION_KEY`를 새 키로 바꾼 뒤 encrypt). 이 스크립트는
아직 만들어져 있지 않으니, 실제로 키를 교체할 시점에 `scripts/reencrypt.mjs` 같은 이름으로
추가하세요.

## 3. 접근 알림(SMS/이메일) 연동 {#알림}

파일: [src/lib/notify.ts](src/lib/notify.ts) 함수 `notifyOwnerOfAccess`

지금은 스텁 상태로, 실제 발송 없이 `logs/access-notifications.log`에 기록하고
콘솔에 출력만 합니다. 실서비스에서는 이 함수 안의 `TODO(production)` 주석 위치에 실제
SMS/이메일 API 호출을 추가하세요.

- 한국 SMS는 [Solapi](https://solapi.com) 또는 [네이버 클라우드 플랫폼 SENS](https://www.ncloud.com/product/applicationService/sens)가 흔히 쓰입니다.
- 이메일은 [Resend](https://resend.com), [SendGrid](https://sendgrid.com) 등.
- 호출 시점: `src/app/e/[token]/page.tsx`(1단계 열람)와
  `src/app/api/e/[token]/tier2/route.ts`(2단계 열람) 양쪽에서
  `recordCardAccess`([src/lib/access-log.ts](src/lib/access-log.ts))를 통해 이미 연결되어
  있으므로, `notify.ts` 내부만 실제 provider 호출로 바꾸면 나머지 코드는 안 건드려도 됩니다.

## 4. 법률 검토가 필요한 부분

파일: [src/lib/consent-text.ts](src/lib/consent-text.ts)

회원가입 시 보여주는 약관/동의 문구(일반 동의, 민감정보 동의, 공개범위 동의, 법정대리인 동의)의
**초안**입니다. 실제 사용자를 받기 전에 반드시 개인정보보호 전문 변호사 검토를 받으세요.
문구를 바꾸면 `CONSENT_VERSION` 상수를 올리는 것을 잊지 마세요 — 버전이 바뀌면(추후 구현 시)
기존 회원에게 재동의를 받는 로직을 추가해야 합니다.

## 5. Rate limiting

파일: [src/lib/rate-limit.ts](src/lib/rate-limit.ts)

현재는 서버 프로세스 메모리에 저장하는 방식이라 **서버 인스턴스를 여러 대로 늘리는 순간
(예: Vercel의 여러 서버리스 인스턴스, PM2 클러스터 모드) 인스턴스별로 따로 세기 때문에 제한이
느슨해집니다.** 트래픽이 늘어나 인스턴스를 2개 이상 쓰게 되면 [Upstash Redis](https://upstash.com)
등으로 교체하세요. 2단계 PIN 시도 제한을 적용하는 곳은
[src/app/api/e/[token]/tier2/route.ts](src/app/api/e/%5Btoken%5D/tier2/route.ts)의
`isRateLimited` 호출 부분입니다.

## 6. DB / Prisma {#3-db--prisma}

파일: [prisma/schema.prisma](prisma/schema.prisma)

- 로컬은 SQLite(`prisma/dev.db`, git에 커밋 안 됨). 운영 배포 시 `datasource db`의
  `provider`를 `"postgresql"`로 바꾸고 `DATABASE_URL`을 Postgres 연결 문자열로 교체한 뒤
  `npx prisma migrate deploy`를 실행하세요.
- **주의**: 이 프로젝트는 Prisma `6.19.3`으로 버전을 고정했습니다(`package.json`에 캐럿 없이
  정확한 버전). `npm update` 등으로 Prisma를 올리기 전에 [ERROR_LOG.md](ERROR_LOG.md)의
  2026-08-28 항목을 꼭 읽어보세요 — 이 시점 `prisma` 패키지의 `latest` 태그가 아직 정식
  출시되지 않은 8.0 RC를 가리키고 있어서, 스키마 작성 방식 자체가 바뀌는 큰 변경이
  섞여 있었습니다.
- 모델 설명은 스키마 파일 안의 주석을 참고하세요 (`User`, `Consent`, `MedicalProfile`,
  `EmergencyCard`, `AccessLog`).
- 스키마를 고치면: `npx prisma migrate dev --name <설명>` 실행 → 마이그레이션 파일이
  `prisma/migrations/`에 생기고 `dev.db`에 바로 적용됩니다.

## 7. 로그인 방식을 카카오/네이버 소셜 로그인으로 바꾸고 싶을 때

파일: [src/lib/auth.ts](src/lib/auth.ts), [src/app/login/](src/app/login/), [src/app/register/](src/app/register/)

현재는 이메일/비밀번호 + bcrypt + jose JWT 쿠키로 직접 구현되어 있습니다. 소셜 로그인이
필요해지면 [NextAuth.js(Auth.js)](https://authjs.dev)를 새로 붙이는 게 가장 빠릅니다 — 이
프로젝트는 NextAuth를 쓰지 않으므로 처음부터 설정해야 합니다. `createSession`/`getSessionUserId`
쓰는 곳(`src/lib/session-guard.ts`의 `requireUser`, 모든 dashboard 페이지, `/e/[token]`
관련 API)을 NextAuth의 세션 체크로 교체해야 합니다.

## 8. 카드/QR 디자인을 바꾸고 싶을 때 {#print} {#wallpaper} {#qr-토큰}

| 하고 싶은 것 | 파일 |
|---|---|
| 인쇄용 카드(앞/뒷면) 레이아웃·문구 수정 | [src/app/card/print/page.tsx](src/app/card/print/page.tsx) |
| 잠금화면 배경 이미지 디자인(색상/폰트/배치) 수정 | [src/app/card/wallpaper/WallpaperGenerator.tsx](src/app/card/wallpaper/WallpaperGenerator.tsx) — canvas로 직접 그림 |
| QR코드 자체(크기, 에러정정 레벨 등) | [src/lib/qr.ts](src/lib/qr.ts) `cardQrDataUrl` |
| 응급 화면(스캔했을 때 뜨는 페이지)의 정보 배치 | [src/app/e/[token]/page.tsx](src/app/e/%5Btoken%5D/page.tsx) |
| QR/NFC/잠금화면이 가리키는 링크 자체를 바꾸고 싶을 때(토큰 재발급) | 코드가 아니라 대시보드의 "보안·QR 관리" 메뉴에서 처리 — [src/app/dashboard/security/](src/app/dashboard/security/) |

## 9. 자주 하고 싶은 것 → 파일 위치 (요약표)

| 하고 싶은 것 | 파일 / 위치 |
|---|---|
| 1단계(무인증) 공개 항목 종류 추가/삭제 | `prisma/schema.prisma`의 `MedicalProfile` "Tier 1" 구역 + [src/app/dashboard/profile/ProfileForm.tsx](src/app/dashboard/profile/ProfileForm.tsx) + [src/app/e/[token]/page.tsx](src/app/e/%5Btoken%5D/page.tsx) 3곳을 같이 수정해야 함 |
| 2단계(PIN) 공개 항목 종류 추가/삭제 | 위와 동일하되 `fullHistoryEnc`류 필드 + [src/app/api/e/[token]/tier2/route.ts](src/app/api/e/%5Btoken%5D/tier2/route.ts) |
| 비밀번호 정책(길이 등) 변경 | [src/lib/validation.ts](src/lib/validation.ts) `registerSchema` |
| PIN 길이/형식 변경 | [src/lib/validation.ts](src/lib/validation.ts) `pinSchema` + [src/lib/token.ts](src/lib/token.ts) `generatePin` |
| 회원가입 동의 문구 수정 | [src/lib/consent-text.ts](src/lib/consent-text.ts) (법률 검토 필요, [4번](#4-법률-검토가-필요한-부분) 참고) |
| 대시보드 메뉴 추가 | [src/app/dashboard/layout.tsx](src/app/dashboard/layout.tsx) `NAV` 배열 |
| 데이터 다운로드(내보내기) 항목 추가 | [src/app/api/export/route.ts](src/app/api/export/route.ts) |
| 계정 삭제 시 같이 지워야 할 데이터 추가 | `prisma/schema.prisma`에서 새 모델에 `onDelete: Cascade` 관계를 걸어두면 [src/app/dashboard/actions.ts](src/app/dashboard/actions.ts)의 `deleteAccountAction`(단순 `prisma.user.delete`)이 자동으로 같이 지움 — 별도 코드 수정 불필요 |

## 10. 테스트

파일: [scripts/smoke-test.mjs](scripts/smoke-test.mjs)

회원가입 → 의료정보 저장 → PIN 발급 → 익명 사용자로 QR 열람 → 2단계 PIN 인증 → 열람 이력 확인
→ 인쇄/잠금화면/NFC 페이지 렌더 → 데이터 내보내기 → 오답 PIN 거부 → 카드 비활성화까지 전체
흐름을 Playwright로 자동 점검합니다.

```bash
npm run dev        # 또는 npm run build && npm start — 서버가 http://localhost:3000 에서 떠 있어야 함
npm run smoke       # 다른 터미널에서 실행
```

기능을 고칠 때마다 이 스크립트도 관련 부분을 같이 업데이트하면, 나중에 다시 손댈 때 수동으로
전체 플로우를 클릭해보지 않아도 됩니다.

## 11. 배포 체크리스트

1. `.env`의 모든 시크릿을 새로 생성해서 배포 환경 변수로 등록 ([1번](#1-환경변수--배포-전-필수-교체-항목))
2. `NEXT_PUBLIC_APP_URL`을 실제 도메인으로 설정
3. Postgres 등 운영 DB로 전환, `npx prisma migrate deploy`
4. [src/lib/notify.ts](src/lib/notify.ts)에 실제 SMS/이메일 provider 연동 ([3번](#3-접근-알림smsemail-연동))
5. [src/lib/consent-text.ts](src/lib/consent-text.ts) 법률 검토 완료
6. [src/lib/rate-limit.ts](src/lib/rate-limit.ts) — 인스턴스를 2대 이상 띄운다면 Redis 기반으로 교체
7. `npm run build`로 빌드 에러 없는지 확인, `npm run smoke`로 핵심 플로우 확인
