# CUSTOMIZATION_GUIDE

이 문서는 "내가 뭘 고치고 싶은데 어느 파일을 건드려야 하지?"에 바로 답하기 위한
살아있는 지도입니다. 기능을 새로 추가하거나 바꿀 때마다 이 문서도 같이 업데이트하세요.

## 배포 현황 (2026-08-28)

- **라이브 주소**: https://emergency-medical-qr.vercel.app
- **호스팅**: Vercel Hobby(무료 티어) — 프로젝트 `smile-mask/emergency-medical-qr`
- **DB**: Neon Postgres(무료 티어) — 프로젝트 `SmileMask`
- **배포 방법**: `master` 브랜치에 `git push`만 하면 Vercel이 GitHub 연동을 통해
  자동으로 빌드·배포합니다 (`npx vercel deploy`를 로컬에서 직접 실행하지 마세요 — 이
  계정 환경에서 CLI 업로드 배포가 반복적으로 멈추는 문제가 있었습니다, 자세한 내용은
  [ERROR_LOG.md](ERROR_LOG.md)의 2026-08-28 "Vercel CLI가 계속 멈춤" 항목 참고).
- **환경변수**: Vercel 대시보드 → 프로젝트 → Settings → Environment Variables에
  `DATABASE_URL`, `DIRECT_URL`, `ENCRYPTION_KEY`, `JWT_SECRET`, `IP_HASH_SALT_SEED`,
  `NEXT_PUBLIC_APP_URL`이 이미 설정되어 있습니다. 로컬 `.env`의 값과는 다른(운영 전용)
  값입니다 — 로컬 값을 그대로 옮기지 마세요.

## 0. 프로젝트 개요

- **무엇**: 응급상황 대비 QR/NFC 기반 의료정보 카드 서비스. 지병·복용약·알레르기·비상연락처를
  암호화 저장하고, QR/NFC/잠금화면으로 공유.
- **스택**: Next.js 16 (App Router) + TypeScript + Tailwind v4 + Prisma 6.19.3 (Postgres,
  Neon 무료 티어) + 커스텀 세션 인증(jose JWT + httpOnly 쿠키, NextAuth 미사용).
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
| `DATABASE_URL` / `DIRECT_URL` | Postgres(Neon) 연결 문자열 | 운영은 Vercel에 이미 설정됨. 새 환경에서 셋업할 땐 6번 "DB / Prisma" 섹션 참고. |
| `RESEND_API_KEY` | 접근 알림 이메일 발송(Pro 플랜) | [3. 접근 알림](#알림) 참고, 비워두면 로그만 남김 |
| `TOSS_SECRET_KEY` / `NEXT_PUBLIC_TOSS_CLIENT_KEY` | 구독 결제(Toss Payments) | [12. 결제(구독) 연동](#12-결제구독-연동) 참고, 테스트 키만 사용 중 |
| `CRON_SECRET` | 매일 자동 재청구(Vercel Cron) 인증 | [12. 결제(구독) 연동](#12-결제구독-연동) 참고 |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_BOT_USERNAME` / `TELEGRAM_WEBHOOK_SECRET` | 텔레그램 접근 알림 | [3. 접근 알림](#알림) 참고 |
| `NEXT_PUBLIC_APP_URL` | QR코드에 인코딩될 기준 URL | 실제 배포 도메인(예: `https://your-domain.com`)으로 변경. **이걸 안 바꾸면 운영 QR이 localhost를 가리킵니다.** |

## 2. 암호화 키 교체(재암호화)가 필요할 때

파일: [src/lib/crypto.ts](src/lib/crypto.ts)

`ENCRYPTION_KEY`를 교체하면 기존에 암호화되어 저장된 모든 `*Enc` 컬럼(`MedicalProfile` 테이블,
[prisma/schema.prisma](prisma/schema.prisma) 참고)을 옛날 키로 복호화 → 새 키로 재암호화하는
1회성 스크립트를 직접 작성해서 돌려야 합니다. `encryptField`/`decryptField` 함수를 그대로
재사용하면 됩니다 (구키로 decrypt, `ENCRYPTION_KEY`를 새 키로 바꾼 뒤 encrypt). 이 스크립트는
아직 만들어져 있지 않으니, 실제로 키를 교체할 시점에 `scripts/reencrypt.mjs` 같은 이름으로
추가하세요.

## 3. 접근 알림(이메일/텔레그램/SMS/카카오) 연동 {#알림}

파일: [src/lib/notify.ts](src/lib/notify.ts) (`notifyOwnerOfAccess`, `notifySubscriptionEvent`)

**이메일과 텔레그램 둘 다 실제로 연동되어 있습니다** (2026-08-28) — 둘 다 Pro 플랜
사용자에게만 실제 발송되고, Free 플랜은 로그만 남습니다(의도된 동작,
`BUSINESS_MODEL.md`의 요금제 표 참고).

**이메일**: [Resend](https://resend.com)
1. https://resend.com 무료 가입 (개인, 카드 등록 불필요) → API Keys에서 키 발급
2. `.env`(로컬) 또는 Vercel 환경변수(운영)에 `RESEND_API_KEY` 설정
3. 도메인 인증 없이 테스트하려면 `NOTIFY_FROM_EMAIL`을 비워두면 Resend의 공용 발신 주소
   (`onboarding@resend.dev`)로 자동 발송됩니다. 실제 서비스에서는 본인 도메인을 Resend에
   인증하고 `NOTIFY_FROM_EMAIL`을 그 주소로 설정하세요.

**텔레그램** (이메일을 잘 안 보는 사용자를 위한 대안 — 완전 무료, 사업자등록 불필요):
1. 텔레그램에서 `@BotFather` → `/newbot` → 봇 이름/아이디 정하기 → 토큰 발급
2. `TELEGRAM_BOT_TOKEN`(발급받은 토큰), `TELEGRAM_BOT_USERNAME`(봇 아이디, `@` 제외) 설정
3. 웹훅 등록 (최초 1회, 로컬 아무 터미널에서):
   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<도메인>/api/telegram/webhook"
   ```
4. 사용자는 대시보드 "보안·QR 관리"에서 안내되는 코드를 봇에게 `/start <코드>`로 보내면
   연동됨 — [src/app/api/telegram/webhook/route.ts](src/app/api/telegram/webhook/route.ts)가
   `EmergencyCard.telegramLinkCode`로 사용자를 찾아 `telegramChatId`를 저장합니다.
5. 여러 도메인(로컬/스테이징/운영)을 오가며 테스트한다면, `setWebhook`은 마지막으로 등록한
   URL 하나만 유효합니다 — 운영 배포 후에는 운영 도메인으로 다시 등록하세요.

**SMS와 카카오톡 알림톡은 아직 연동되어 있지 않습니다** — 둘 다 아래 이유로 개인
사업자등록 전에는 사실상 막혀 있습니다:
- **카카오 알림톡**: 발신 프로필 승인에 사업자등록번호가 필요합니다 (개인 불가한 경우가
  대부분). 건당 발송 비용도 발생합니다.
- **SMS**: Solapi/NCP SENS 등 어떤 업체를 쓰든 건당 요금(대략 20원 내외)이 발생합니다.

사업자등록을 하게 되면, `notify.ts`의 `notifyOwnerOfAccess` 함수 안에 provider 호출을
추가하면 됩니다 — 호출 시점(`src/lib/access-log.ts`의 `recordCardAccess`)은 이미
연결되어 있으므로 `notify.ts` 내부만 바꾸면 됩니다.

## 4. 법률 검토가 필요한 부분

파일: [src/lib/consent-text.ts](src/lib/consent-text.ts)

회원가입 시 보여주는 약관/동의 문구(일반 동의, 민감정보 동의, 공개범위 동의, 법정대리인 동의)는
개인정보보호법이 요구하는 일반적인 구조(수집항목/목적/보유기간/제3자제공/처리위탁/이용자
권리)를 따라 작성한 **초안**입니다 — 실제 변호사 검토를 받은 것은 아닙니다.
`PRIVACY_CONTACT_NOTICE`의 개인정보 보호책임자 이름/연락처는 placeholder이니 실제 정보로
교체하세요. 실제 사용자를 받기 전에 반드시 개인정보보호 전문 변호사 검토를 받으세요.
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

- **로컬/운영 모두 Postgres(Neon)를 씁니다.** SQLite는 더 이상 안 씁니다 — 처음엔
  로컬 SQLite로 시작했다가, Vercel(서버리스)에 배포하려면 로컬 파일 DB가 유지되지 않아서
  통째로 Neon Postgres 무료 티어로 전환했습니다.
- `datasource db`에 `url`(런타임용, pooled 연결)과 `directUrl`(마이그레이션 전용,
  non-pooled 연결) 두 개를 씁니다 — Neon 대시보드의 Connect 패널에서 호스트 이름에
  `-pooler`가 붙은 게 `DATABASE_URL`, 안 붙은 게 `DIRECT_URL`입니다.
- 로컬 개발과 운영 배포가 **같은 Neon 프로젝트**를 공유합니다(둘 다 무료 티어 안에서
  운영하기 위한 단순화). 로컬에서 테스트 데이터를 만들면 운영 DB에도 그대로 쌓이니,
  테스트 후에는 직접 지워주거나(스크립트 예시는 [scripts/smoke-test.mjs](scripts/smoke-test.mjs)
  참고) 나중에 Neon의 브랜치(Branch) 기능으로 dev/prod를 분리하세요.
- **주의**: 이 프로젝트는 Prisma `6.19.3`으로 버전을 고정했습니다(`package.json`에 캐럿 없이
  정확한 버전). `npm update` 등으로 Prisma를 올리기 전에 [ERROR_LOG.md](ERROR_LOG.md)의
  2026-08-28 항목을 꼭 읽어보세요 — 이 시점 `prisma` 패키지의 `latest` 태그가 아직 정식
  출시되지 않은 8.0 RC를 가리키고 있어서, 스키마 작성 방식 자체가 바뀌는 큰 변경이
  섞여 있었습니다.
- 모델 설명은 스키마 파일 안의 주석을 참고하세요 (`User`, `Consent`, `MedicalProfile`,
  `EmergencyCard`, `AccessLog`).
- 스키마를 고치면: `npx prisma migrate dev --name <설명>` 실행 → 마이그레이션 파일이
  `prisma/migrations/`에 생기고 Neon DB에 바로 적용됩니다. `git push`로 배포하면
  `package.json`의 `build` 스크립트가 `prisma migrate deploy`를 자동으로 실행해서
  운영 DB에도 같은 마이그레이션이 적용됩니다.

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
| Pro 요금제 가격 변경 | [src/lib/toss.ts](src/lib/toss.ts) `PRO_PLAN_PRICE_KRW` |
| Pro 전용 기능 추가(잠그기) | 해당 기능 코드에서 `prisma.subscription.findUnique({ where: { userId } })` 조회 후 `plan === "pro" && currentPeriodEnd > new Date()` 체크 추가 — 예시: [src/lib/access-log.ts](src/lib/access-log.ts)의 이메일 발송 분기 |

## 10. 테스트

파일: [scripts/smoke-test.mjs](scripts/smoke-test.mjs)

회원가입 → 의료정보 저장 → PIN 발급 → 익명 사용자로 QR 열람 → 2단계 PIN 인증 → 열람 이력 확인
→ 인쇄/잠금화면/NFC 페이지 렌더 → 데이터 내보내기 → 오답 PIN 거부 → 카드 비활성화까지 전체
흐름을 Playwright로 자동 점검합니다.

```bash
npm run dev        # 또는 npm run build && npm start — 서버가 http://localhost:3000 에서 떠 있어야 함
npm run smoke       # 다른 터미널에서 실행
```

라이브(운영) 사이트를 점검하고 싶으면:

```bash
SMOKE_BASE_URL=https://emergency-medical-qr.vercel.app npm run smoke
```

기능을 고칠 때마다 이 스크립트도 관련 부분을 같이 업데이트하면, 나중에 다시 손댈 때 수동으로
전체 플로우를 클릭해보지 않아도 됩니다. **배포할 때마다(특히 새 경로/페이지를 추가했을 때)
라이브 사이트에도 이 스크립트를 한 번 돌려보세요** — 로컬에서 통과해도 배포본에서만 나는
문제가 있을 수 있습니다(실제로 `/dashboard/logs` 라우팅 문제를 이렇게 발견했습니다,
[ERROR_LOG.md](ERROR_LOG.md) 참고).

## 11. 배포 체크리스트

완료된 항목(✅)과 아직 남은 항목을 구분해뒀습니다.

1. ✅ `.env`의 모든 시크릿을 새로 생성해서 배포 환경 변수로 등록 ([1번](#1-환경변수--배포-전-필수-교체-항목)) — Vercel에 설정 완료
2. ✅ `NEXT_PUBLIC_APP_URL`을 실제 도메인으로 설정 — `https://emergency-medical-qr.vercel.app`
3. ✅ Postgres(Neon) 운영 DB로 전환, 마이그레이션 적용 완료
4. 🟡 [src/lib/notify.ts](src/lib/notify.ts) 이메일 연동 완료(Pro 플랜) — SMS/카카오는 사업자등록 전까지 보류 ([3번](#알림))
5. ⬜ [src/lib/consent-text.ts](src/lib/consent-text.ts) 법률 검토 — 아직 안 함, 실제 사용자 받기 전 필수
6. ⬜ [src/lib/rate-limit.ts](src/lib/rate-limit.ts) — 지금은 무료 티어 단일 인스턴스라 괜찮지만, 트래픽이 늘면 Redis 기반으로 교체
7. ✅ `npm run build` 빌드 확인, `npm run smoke` 로컬/라이브 둘 다 통과 확인
8. ✅ 결제(구독) — 테스트 키 연결 + 매일 자동 재청구 Cron까지 완성. 실제 결제를 받으려면 [12번](#12-결제구독-연동)의 라이브 키 전환 절차 참고

## 12. 결제(구독) 연동

파일: [prisma/schema.prisma](prisma/schema.prisma)의 `Subscription` 모델,
[src/lib/gumroad.ts](src/lib/gumroad.ts), [src/app/dashboard/billing/](src/app/dashboard/billing/),
[src/app/api/billing/activate-license/route.ts](src/app/api/billing/activate-license/route.ts)

**2026-09-15 변경: Toss Payments → Gumroad 라이선스 키 방식으로 교체했습니다.**
이유: Toss Payments는 라이브 가맹점 키를 받으려면 사업자등록증이 필요한데, 1인
운영자가 지금 당장 사업자등록이 없는 상황이었습니다. Gumroad는 PixelBatch·
PulseGuard에서 이미 쓰고 있는 것과 같은 방식으로, **사업자등록 없이 개인 자격으로
바로 구독 상품을 판매·정산받을 수 있습니다.** (반복적인 정기 판매가 쌓이면 세금
신고를 위해 나중에 개인사업자 등록을 고려하는 게 좋지만, 그건 "판매 가능 여부"가
아니라 "신고 방법"의 문제라 지금 당장 막히는 건 없습니다.)

**작동 방식**: 결제창을 직접 만들지 않고 Gumroad 상품 페이지로 보냅니다 → 구매하면
Gumroad가 라이선스 키를 이메일로 보내줍니다 → 사용자가 `/dashboard/billing`에 그
키를 붙여넣으면 서버가 Gumroad API로 유효성만 확인하고 `Subscription.plan`을
`pro`로 바꿉니다. 카드 정보는 이 서버를 전혀 거치지 않습니다.

**실제 판매를 시작하려면**:
1. Gumroad에서 새 상품 생성 → 종류 **"구독(Subscription)"** → 가격은
   `src/lib/gumroad.ts`의 `PRO_PLAN_PRICE_KRW`(기본 3,500원)와 맞추기
2. 저장 후 생성된 실제 permalink(주소의 `/l/` 뒤 부분)를 확인해서
   `src/lib/gumroad.ts`의 `GUMROAD_PRODUCT_PERMALINK` 값을 그 값으로 교체
   (PixelBatch에서 이 값이 실제 상품과 달라 구매 링크가 깨졌던 적이 있으니,
   저장 직후 반드시 실제 URL과 대조할 것)
3. 별도 환경변수/시크릿 키는 필요 없습니다 — Gumroad 라이선스 확인 API는 공개
   API라 인증 키가 필요 없습니다.

**구독 상태 재확인(하루 1번) — 2026-09-15**: 매일 새벽 3시(UTC), Vercel Cron이
[src/app/api/cron/reverify-licenses/route.ts](src/app/api/cron/reverify-licenses/route.ts)를
호출해서 Pro 사용자의 라이선스가 아직 유효한지 Gumroad에 물어봅니다(`vercel.json`의
`crons` 설정). 이 앱은 카드를 직접 청구하지 않습니다 — Gumroad가 매달 알아서
청구하고, 해지/결제실패 시 그 사실만 이 크론이 확인해서 반영합니다:
- 정상: `currentPeriodEnd`를 32일 뒤로 연장(다음 재확인까지의 그레이스 기간)
- Gumroad가 해지/결제실패로 확인해줌: 즉시 `plan`을 `free`로 전환 + 알림 발송
- 확인 자체가 네트워크 오류로 실패: 그레이스 기간이 남아있으면 그대로 Pro 유지
  (일시적 장애로 유료 사용자가 잘못 강등되는 것을 방지)

구독 취소는 이 앱이 아니라 **Gumroad(app.gumroad.com/library)에서** 사용자가 직접
합니다 — `/dashboard/billing`에는 그 페이지로 가는 링크만 있습니다.

호출 인증은 `CRON_SECRET` 환경변수로 합니다 (기존과 동일). 로컬에서 수동 테스트:
```bash
curl -H "Authorization: Bearer <CRON_SECRET 값>" http://localhost:3000/api/cron/reverify-licenses
```

**Free/Pro 기능 차이**: 지금은 딱 하나 — 접근 알림 실제 이메일 발송 여부([3번](#알림))만
플랜에 따라 갈립니다. 다른 기능(가족 계정, 무제한 QR 재발급 등 `BUSINESS_MODEL.md`에 적힌
항목)은 아직 실제로 잠겨있지 않습니다 — 필요할 때 해당 기능 코드에 `subscription.plan`
체크를 추가하세요.

## 13. 방문자 통계

파일: [src/lib/analytics.ts](src/lib/analytics.ts), [src/app/dashboard/analytics/page.tsx](src/app/dashboard/analytics/page.tsx)

랜딩페이지(`/`) 방문만 기록합니다 — 방문할 때마다 `recordPageVisit`이 호출되어
`PageVisit` 테이블에 한 줄씩 쌓입니다. IP는 저장하지 않고, `AccessLog`와 똑같은
날짜별-회전 해시(`hashIp`)만 씁니다. `/dashboard/analytics`에서 오늘 방문자·오늘
조회수·누적 조회수·최근 14일 그래프를 볼 수 있습니다.

- **다른 페이지도 추적하고 싶다면**: 해당 페이지를 async 서버 컴포넌트로 만들고
  (또는 이미 async라면) 맨 위에서 `await recordPageVisit("/원하는경로", await getClientIp())`
  한 줄만 추가하면 됩니다.
- **봇 트래픽 필터링은 안 되어 있습니다** — User-Agent로 크롤러를 걸러내지 않으므로,
  검색엔진 봇 등이 방문 수를 부풀릴 수 있습니다. 트래픽이 늘어나면 추가하세요.
- 날짜 경계는 한국시간(KST, UTC+9) 고정 오프셋으로 계산합니다 — 로컬 타임존 메서드를
  섞어 쓰다가 실제로 버그가 났던 적이 있으니(ERROR_LOG.md 2026-08-28 참고), 이 로직을
  건드릴 땐 `kstMidnightUtc`/`kstDateKey` 패턴을 그대로 유지하세요.

## 14. 검색엔진 등록(SEO)

파일: [src/app/layout.tsx](src/app/layout.tsx) (메타태그), [src/app/sitemap.ts](src/app/sitemap.ts), [src/app/robots.ts](src/app/robots.ts)

**코드는 이미 다 되어 있습니다** — 메타 태그(Open Graph, 키워드, JSON-LD 구조화 데이터),
`sitemap.xml`, `robots.txt`가 배포와 동시에 자동으로 생성됩니다. **`/e/[token]`
(응급정보 화면)과 `/dashboard/*`는 robots.txt에서 명시적으로 크롤링 금지**해뒀습니다 —
누군가의 의료정보가 검색엔진에 노출되면 안 되기 때문에 이건 절대 건드리지 마세요.

남은 건 각 검색엔진에 **직접 사이트를 등록**하는 것뿐이고, 이건 사장님 계정으로
해야 하는 부분입니다:

1. **네이버**: https://searchadvisor.naver.com 접속 → 사이트 등록 →
   `https://emergency-medical-qr.vercel.app` 입력 → 소유 확인(HTML 태그 방식 선택) →
   발급되는 값을 `NEXT_PUBLIC_NAVER_SITE_VERIFICATION` 환경변수로 설정 → 재배포 →
   네이버 사이트에서 "확인" 클릭 → 사이트맵 제출(`/sitemap.xml`)
2. **구글**: https://search.google.com/search-console 접속 → 소유권 확인(HTML 태그
   방식) → 발급값을 `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`으로 설정 → 재배포 → 확인 →
   사이트맵 제출

**현실적으로 기대할 것**: "검색이 아주 잘 되게"는 코드만으로는 안 됩니다. 신규
사이트는 등록해도 몇 주~몇 달간 노출 순위가 낮은 게 정상입니다. 실제로 순위를 올리려면
꾸준한 콘텐츠(블로그, 후기), 백링크, 실제 트래픽이 필요합니다 — 이건 SEO 설정이
아니라 마케팅 활동의 영역입니다.

## 15. 광고(AdSense/쿠팡 파트너스)

파일: [src/components/ads/AdSenseSlot.tsx](src/components/ads/AdSenseSlot.tsx), [src/components/ads/CoupangBanner.tsx](src/components/ads/CoupangBanner.tsx), [src/app/page.tsx](src/app/page.tsx)

**2026-08-28 갱신: 랜딩페이지 외 대부분의 페이지에도 광고가 붙어 있습니다** — 회원가입,
로그인, 대시보드(개요/보안/구독/열람이력/통계/내데이터), NFC 안내 페이지까지 총 10개
페이지에 `<AdSenseSlot />`을 넣었습니다.

**다만 아래 4개 페이지에는 절대로 넣으면 안 됩니다 (예외 없음)**:
- `/e/[token]` (응급정보 화면)
- `/dashboard/profile` (의료정보 입력 폼)
- `/card/print` (인쇄용 카드)
- `/card/wallpaper` (잠금화면 배경)

이 4개는 실제 사용자의 혈액형·알레르기·복용약 같은 건강정보가 화면에 그대로 표시되는
곳입니다. 여기에 광고를 붙이면:
1. 애드센스 정책(개인/건강정보 관련 콘텐츠 광고 제한) 위반으로 **계정 전체가 정지될
   위험**이 있습니다 — 그러면 나머지 10개 페이지의 광고 수익도 전부 같이 사라집니다.
2. 실제 응급상황에서 정보를 찾는 사람에게 광고가 방해가 됩니다.
3. "개인정보는 안전하게"라는 이 서비스의 핵심 신뢰 메시지와 정면으로 배치됩니다.

새 페이지를 추가할 때도 이 기준(실제 건강정보가 화면에 표시되는가)으로 광고 삽입
여부를 판단하세요.

**AdSense**:
1. https://www.google.com/adsense 가입 → 사이트 심사 신청(도메인:
   `emergency-medical-qr.vercel.app`) → 승인
2. 승인 후 발급되는 게시자 ID(`ca-pub-` 로 시작)를 `NEXT_PUBLIC_ADSENSE_CLIENT_ID`로 설정
3. AdSense 대시보드에서 광고 단위 만들고 슬롯 ID를 `NEXT_PUBLIC_ADSENSE_SLOT_ID`로 설정
4. **중요**: AdSense 설정에서 "자동 광고"를 반드시 꺼두세요. 켜두면 구글이 사이트
   아무 곳에나(대시보드, 응급정보 화면 포함) 자기 판단으로 광고를 넣을 수 있습니다.
5. 심사 통과가 쉽지 않을 수 있습니다 — 트래픽이 적은 신규 사이트, 콘텐츠 분량 등에
   따라 반려될 수 있습니다.

**쿠팡 파트너스** (개인사업자 등록 없이도 가입 가능 — 원천징수 3.3% 방식):
1. https://partners.coupang.com 가입 → 승인
2. "링크 생성 → 다이나믹 배너"에서 배너 생성 (크기 680x140 유지 — 코드가 이 크기로
   고정되어 있음, 바꾸려면 [src/components/ads/CoupangBanner.tsx](src/components/ads/CoupangBanner.tsx)의
   `WIDTH`/`HEIGHT` 상수도 같이 바꿀 것)
3. **iframe이 아니라 JS 위젯 코드**로 나옵니다 (`new PartnersCoupang.G({...})` 형태) —
   그 코드 안의 `id`와 `trackingCode` 값만 각각 `NEXT_PUBLIC_COUPANG_WIDGET_ID`,
   `NEXT_PUBLIC_COUPANG_TRACKING_CODE`로 설정하면 됩니다
4. 쿠팡 파트너스 이용약관상 필수 고지 문구("이 포스팅은 쿠팡 파트너스 활동의
   일환으로...")는 이미 `CoupangBanner.tsx`에 포함되어 있어 지울 필요 없습니다 — 오히려
   지우면 약관 위반입니다.
5. `<AdSenseSlot />`과 마찬가지로 `<CoupangBanner />`도 동일한 10개 안전한 페이지(랜딩,
   회원가입, 로그인, 대시보드 개요/보안/구독/열람이력/통계/내데이터, NFC 안내)에
   배치되어 있습니다 — 4개 제외 페이지(응급정보 화면, 의료정보 입력, 카드 인쇄,
   잠금화면)는 여기도 동일하게 절대 넣지 마세요.

두 환경변수 다 안 채워두면 아무것도 렌더링되지 않습니다(에러도 안 남) — 준비되는
대로 하나씩 켜면 됩니다.
