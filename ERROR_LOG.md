# 에러 로그

이 문서는 이 프로젝트를 개발/실행하면서 발생한 에러를 기록하는 곳입니다.
새 에러를 겪으면 맨 아래 **[템플릿]** 섹션을 복사해서 위에 새 항목으로 추가하세요
(최신 항목이 위로 오도록). 브라우저 콘솔(F12)이나 터미널에 찍힌 에러 메시지를
그대로 붙여넣으면 나중에 검색하기 쉽습니다.

---

## 2026-08-28 — 방문자 통계 "최근 14일" 그래프에서 오늘 날짜가 빠짐

- **언제**: `/dashboard/analytics`(방문자 통계) 페이지를 만들고 직접 테스트하던 중
- **증상**: 랜딩페이지를 여러 번 방문한 직후 통계 페이지를 보면, 상단 "오늘 방문자/조회수"
  숫자는 맞는데 아래 "최근 14일" 목록에는 **오늘 날짜가 아예 안 나오고** 하루 전 날짜까지만
  표시됨(모든 날짜가 0으로 표시).
- **원인**: 날짜 경계를 계산할 때 `setHours(0,0,0,0)`(서버의 로컬 타임존 기준)로 "오늘 자정"을
  구해놓고, 각 방문 기록을 날짜별로 묶을 때는 `.toISOString().slice(0,10)`(UTC 기준)를
  써서 — 로컬 타임존(한국, UTC+9)과 UTC 사이에 날짜 키가 하루씩 어긋남. 로컬 개발
  환경(Windows, KST)에서는 이 어긋남이 있어도 우연히 안 드러나다가, 실제 비교 로직에서
  날짜 키가 안 맞아 오늘 데이터가 다른 날 버킷으로 새 나감.
- **해결 방법**: 로컬 타임존에 의존하는 `setHours`/`getDate` 대신, UTC+9 고정 오프셋으로
  "오늘(한국 기준)"을 직접 계산하는 함수(`kstMidnightUtc`, `kstDateKey`,
  [src/lib/analytics.ts](src/lib/analytics.ts))로 통일함. 한국은 서머타임이 없어서 고정
  오프셋 계산이 항상 안전함.
- **재발 방지**: 날짜/시간 관련 로직을 짤 때 로컬 타임존 기반 Date 메서드(`getHours`,
  `setDate`, `getDate` 등)와 UTC 기반 메서드(`toISOString`, `getUTCDate` 등)를 **섞어 쓰지
  말 것.** 특히 로컬 개발 환경(보통 KST)과 Vercel 프로덕션(기본 UTC)의 서버 타임존이
  다르기 때문에, 로컬에서 통과한 테스트가 배포본에서는 다르게 동작할 수 있음 — 날짜 경계가
  들어가는 기능은 배포 후에도 꼭 한 번 더 확인할 것.

---

## 2026-08-28 — `npx prisma migrate dev`가 항상 "non-interactive environment" 에러로 실패

- **언제**: 스키마에 새 컬럼(`EmergencyCard.telegramLinkCode` 등)을 추가하고 마이그레이션을
  만들려던 중
- **에러 메시지**:
  ```
  ⚠️  Warnings for the current datasource:
    • A unique constraint covering the columns `[telegramLinkCode]` on the table
      `EmergencyCard` will be added. If there are existing duplicate values, this will fail.

  Error: Prisma Migrate has detected that the environment is non-interactive, which is not supported.
  ```
- **원인**: `prisma migrate dev`는 스키마 변경에 "데이터 손실 가능성" 등 경고가 하나라도
  있으면 사용자에게 Y/N으로 확인받는 대화형 명령인데, 이 개발 환경(Claude Code가 명령을
  실행하는 셸)은 TTY가 없어서 그 확인을 받을 수 없음. `echo "y" | ...`로 표준입력을
  흘려보내도 안 됨 — Prisma가 TTY 존재 여부 자체를 체크해서 아예 시작을 거부함.
  `--create-only` 플래그를 줘도 동일하게 막힘.
- **해결 방법**: `prisma migrate dev` 대신 마이그레이션 SQL 파일을 직접 작성함 —
  `prisma/migrations/<타임스탬프>_<이름>/migration.sql`을 기존 마이그레이션 파일 형식과
  동일하게 손으로 작성한 뒤, `npx prisma migrate deploy`(비대화형, 대기 중인 마이그레이션을
  그냥 적용함)로 적용하고 `npx prisma generate`로 클라이언트를 재생성. 새 컬럼은 nullable로
  추가해서(`String?`) 기존 행과의 충돌 여지를 아예 없앰.
- **재발 방지**: 이 프로젝트(또는 이 개발 환경)에서 스키마를 바꿀 땐 처음부터
  `migrate dev`를 시도하지 말고, 직접 SQL 마이그레이션 파일을 작성 → `migrate deploy`
  순서로 진행할 것.

---

## 2026-08-28 — 배포된 사이트에서 `/dashboard/logs`만 계속 404

- **언제**: Vercel + Neon으로 처음 배포한 뒤, 라이브 사이트에서 전체 기능을 스모크
  테스트로 검증하던 중
- **어디서**: `https://emergency-medical-qr.vercel.app/dashboard/logs` (다른 모든
  `/dashboard/*` 경로는 정상)
- **어떻게 발견**: 스모크 테스트에서 "열람 이력이 0건"으로 나옴 → DB를 직접 조회해보니
  실제로는 기록이 2건 정상 저장되어 있었음(=쓰기는 정상, 이 페이지만 문제) → 해당
  URL을 `curl -I`로 직접 확인하니 애플리케이션 에러가 아니라 **HTTP 404** 자체가
  응답으로 오고 있었음
- **응답 헤더**:
  ```
  HTTP/1.1 404 Not Found
  X-Matched-Path: /404
  X-Vercel-Cache: HIT
  ```
- **원인**: 빌드 로그에는 `ƒ /dashboard/logs`로 정상 포함되어 있었고 GitHub에도 파일이
  정상 존재했는데도, 딱 이 경로만 Vercel 라우팅 레이어에서 404로 떨어졌음. 배포
  초반에 CLI 업로드 배포가 여러 번 멈춰서(`막힌` 상태) 강제로 지운 이력이 있었는데,
  그 과정에서 생긴 라우팅/캐시 꼬임으로 추정(확정 원인은 못 찾음).
- **해결 방법**: 원인을 정확히 특정하는 대신, 더 빠르고 확실한 방법을 택함 — 경로
  이름을 `/dashboard/logs` → `/dashboard/history`로 바꿔서 재배포. 문제가 즉시 사라짐.
  변경 파일: `src/app/dashboard/logs/page.tsx` → `src/app/dashboard/history/page.tsx`,
  `src/app/dashboard/layout.tsx`의 NAV 배열, `scripts/smoke-test.mjs`.
- **재발 방지**: 배포 후 반드시 `SMOKE_BASE_URL=<라이브주소> npm run smoke`로 라이브
  사이트 전체를 한 번 더 검증할 것 (로컬에서 통과했다고 배포본도 100% 같다고
  가정하지 말 것). 특정 URL 하나만 이상하면 애플리케이션 코드보다 라우팅/캐시부터
  의심.

---

## 2026-08-28 — Vercel CLI `vercel deploy`가 계속 "빌드 대기(막힘)" 상태에서 멈춤

- **언제**: Vercel + Neon 배포 설정 중, 두 번째 배포부터(첫 배포는 정상 성공)
- **어디서**: 로컬 PowerShell/터미널에서 `npx vercel deploy --prod --yes` 실행 시
- **증상**: "Building…"에서 출력이 멈추고 진행이 안 됨. `vercel ls`로 확인하면 상태가
  `UNKNOWN`, `vercel inspect`로는 `Builds: . [0ms]`— 즉 서버 쪽에서 빌드가 아예 시작도
  안 한 상태로 몇 분씩 대기. Vercel 대시보드에서는 "막힌"(파란 상태 아님) 으로 표시됨.
- **원인**: 로컬에서 CLI 배포 프로세스를 강제 종료(Ctrl+C 격)해도 Vercel 서버 쪽 빌드
  작업은 취소되지 않고 좀비 상태로 큐를 계속 차지해서, 이후 배포가 전부 그 뒤에서
  대기하게 됨. `vercel rm <배포주소> --yes`로 좀비 배포를 지워도 다음 CLI 배포에서
  또 같은 현상이 반복됨 — 로컬 업로드 방식(`vercel deploy`) 자체가 이 계정/환경에서
  불안정했던 것으로 보임.
- **해결 방법**: 근본적으로 CLI 업로드 배포를 포기하고 **GitHub 연동 자동배포**로
  전환. `npx vercel git connect` 실행 → 처음엔 "Login Connection" 에러 →
  Vercel 계정 설정(계정 → 로그인 방법)에서 GitHub 연결 → 그래도 "권한 없음" 에러 →
  https://github.com/apps/vercel 에서 Vercel GitHub App을 해당 저장소에 설치 →
  그제서야 `vercel git connect` 성공. 이후로는 `git push`만 하면 안정적으로
  자동 배포됨(테스트한 3번 모두 30초 내외로 정상 완료).
- **재발 방지**: 이 프로젝트는 처음부터 GitHub 연동 자동배포를 쓸 것 — `vercel deploy`를
  로컬에서 직접 실행하는 방식은 피한다. 코드를 고치고 배포하고 싶으면 그냥
  `git push origin master`만 하면 됨.

---

## 2026-08-28 — PowerShell에서 `npm install` 실행 시 "스크립트를 실행할 수 없음" 오류

- **언제**: 사용자가 관리자 권한 PowerShell에서 `cd D:\Lee\emergency-medical-qr` 후
  `npm install`을 처음 실행했을 때
- **어디서**: 프로젝트 폴더가 아니라 PowerShell 자체 설정 문제. `C:\Program Files\nodejs\npm.ps1`
  스크립트를 로드하려는 시점.
- **에러 메시지**:
  ```
  npm : 이 시스템에서 스크립트를 실행할 수 없으므로 C:\Program Files\nodejs\npm.ps1 파일을
  로드할 수 없습니다. 자세한 내용은 about_Execution_Policies
  (https://go.microsoft.com/fwlink/?LinkID=135170)를 참조하십시오.
  + CategoryInfo          : 보안 오류: (:) [], PSSecurityException
  + FullyQualifiedErrorId : UnauthorizedAccess
  ```
- **원인**: Windows PowerShell은 기본 실행 정책이 `Restricted`라서 서명되지 않은 `.ps1`
  스크립트(npm이 설치하는 `npm.ps1` 포함)를 아예 실행하지 못하게 막아둠. 관리자 권한으로
  PowerShell을 열었더라도 이 정책과는 무관함(관리자 여부와 실행정책은 별개 설정).
- **해결 방법**: PowerShell에서 아래 명령을 한 번 실행 (관리자 권한 불필요, 현재 사용자
  계정에만 적용됨):
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```
  프롬프트가 뜨면 `Y` 입력. 이후 `npm install`, `npm run dev` 등이 정상 동작함.
  (매번 이 설정을 바꾸기 꺼려지면 `npm install` 대신 `npm.cmd install`처럼 `.cmd` 확장자를
  명시해서 우회할 수도 있지만, 위 방법이 근본 해결책이며 Node.js 공식 설치 가이드에서도
  권장하는 설정임.)
- **재발 방지**: 이 리포를 새 Windows 환경(다른 PC 등)에 처음 clone해서 셋업할 때 항상
  먼저 겪을 수 있는 문제이므로, README.md의 "시작하기" 안내에도 이 내용을 링크해 둠.

---

## 2026-08-28 — `prisma` 패키지가 아직 정식 출시되지 않은 8.0 RC로 설치됨

- **언제**: 프로젝트 최초 셋업 중, `npm install prisma @prisma/client ...` 실행 직후
- **어디서**: `D:\Lee\emergency-medical-qr` 프로젝트 셋업, `npx prisma migrate dev --name init` 실행 시
- **어떻게 발생**: `npm install prisma`가 `latest` dist-tag를 따라갔는데, 이 시점 npm 레지스트리에서
  `prisma` 패키지의 `latest` 태그가 정식 버전(7.10.0)이 아니라 `8.0.0-rc.12`(릴리스 후보)를
  가리키고 있었음. `@prisma/client`는 정상적으로 7.10.0이 설치되어 CLI와 클라이언트 버전이
  어긋난 상태였음.
- **에러 메시지**:
  ```
  Error: Prisma schema validation - (get-config wasm)
  Error code: P1012
  error: The datasource property `url` is no longer supported in schema files.
  Move connection URLs for Migrate to `prisma.config.ts` and pass either `adapter`
  for a direct database connection or `accelerateUrl` for Accelerate to the
  `PrismaClient` constructor.
  ```
- **원인**: Prisma 7 RC(→8.0 RC) 라인부터 `schema.prisma`의 `datasource { url = ... }` 방식이
  사라지고 `prisma.config.ts` + driver adapter(`@prisma/adapter-*`) 방식이 강제됨. 이 프로젝트
  스키마는 기존(6.x 이하) 방식으로 작성되어 있어 호환되지 않았음.
- **해결 방법**: `prisma`와 `@prisma/client`를 최신 **정식** 안정 버전인 `6.19.3`으로 버전 고정
  (`npm install prisma@6.19.3 @prisma/client@6.19.3 --save-exact`). `package.json`에 캐럿(`^`)
  없이 정확한 버전으로 박아두었으니, 나중에 `npm install`을 다시 돌려도 실수로 8.x가 딸려오지
  않음. Prisma 7/8 방식(드라이버 어댑터)으로 넘어가고 싶다면 별도로 계획하고 마이그레이션할 것
  — 지금 이 프로젝트에서 그냥 `npm update prisma`를 하면 안 됨.
- **재발 방지**: `npm view prisma dist-tags`로 `latest`가 가리키는 실제 버전을 먼저 확인하는
  습관을 들일 것. 특히 RC/베타가 자주 나오는 패키지는 `npm install pkg@<정확한버전>`으로 고정
  설치하는 것이 안전함.

---

## 2026-08-28 — (참고, 에러 아님) `npx prisma migrate reset`이 AI 에이전트에 의해 차단됨

- **언제**: 스모크 테스트로 만든 테스트 계정을 정리하려고 DB를 초기화하려던 중
- **어디서**: `D:\Lee\emergency-medical-qr`, `npx prisma migrate reset --force` 실행 시
- **무엇**: Prisma CLI가 "Claude Code가 호출한 것으로 감지됨"이라며 DB를 통째로 지우는
  `migrate reset` 실행을 거부하고, 사용자의 명시적 동의 없이는 진행하지 말라는 안내만 출력함.
- **원인**: 에러가 아니라 Prisma의 의도된 안전장치 — AI 에이전트가 실수로 운영 DB를 통째로
  날리는 사고를 막기 위한 기능.
- **처리**: DB 전체를 초기화하는 대신, 테스트로 생성한 계정 1건만 `prisma.user.deleteMany`로
  콕 집어 삭제함(더 좁고 안전한 방법). 정말 DB 전체를 초기화해야 한다면 본인이 직접
  `npx prisma migrate reset`을 실행하세요 — AI가 대신 실행해주지 않습니다.

---

## [템플릿] 새 에러가 생기면 이 형식으로 아래에 추가하세요

```markdown
## YYYY-MM-DD — 한 줄 요약

- **언제**: (예: `npm run dev` 실행 중 / 회원가입 폼 제출 시 / 배포 후 처음 접속했을 때)
- **어디서**: (예: 페이지 URL, 또는 정확한 파일 경로 src/app/...)
- **어떻게 발생**: 재현 방법을 순서대로
- **에러 메시지**: 콘솔/터미널에 나온 에러 메시지 원문 (코드블록으로)
- **원인**: 왜 발생했는지
- **해결 방법**: 무엇을 어떻게 고쳤는지 (파일/함수 명시)
```
