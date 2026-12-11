# Development Guidelines

AI 에이전트 전용 작업 규칙. 일반 개발 지식은 생략하고 이 저장소에만 해당하는 규칙만 적는다.

## 1. 프로젝트 개요

- **Gather**: 초대 링크 하나로 소규모(5~30명) 일회성 이벤트를 관리하는 플랫폼 MVP. 사용자는 주최자·참여자(모바일 퍼스트)와 관리자(데스크톱)다. 기능 정의는 `docs/PRD.md`(F001~F015, 13개 페이지), 작업 순서는 `docs/ROADMAP.md`가 **유일한 기준**이다.
- 이 폴더(`claude-event-manager/`)는 학습 기록 모노레포의 하위 프로젝트다. git 루트는 상위 폴더(`claude-code-mastery/`)다.
- 스택: **Next.js 16 App Router**, React 19, TypeScript 5, Supabase(`@supabase/ssr`), **Tailwind CSS v4**(설정 파일 없음, `app/globals.css`의 `@theme inline`), shadcn/ui(new-york, 테마: tweakcn amethyst-haze에서 경계 대비만 조정), lucide-react.
- 경로 별칭 `@/*`는 **프로젝트 루트**를 가리킨다(`src/` 없음).
- 인증(이메일·Google OAuth, F010)은 이미 구현되어 있다(`app/auth/*`).

## 2. 현재 개발 단계 (반드시 확인)

| Phase | 내용                                           | 데이터 소스 |
| ----- | ---------------------------------------------- | ----------- |
| 1     | 애플리케이션 골격: 라우트·레이아웃·타입        | -           |
| 2     | UI/UX 완성: 모든 화면을 **더미 데이터**로 구현 | (삭제됨)    |
| 3     | DB 스키마·RLS·인증 권한·핵심 기능 API          | Supabase    |
| 4     | 최적화·배포                                    | Supabase    |

- 작업 전 `docs/ROADMAP.md`에서 현재 Task와 Phase를 확인한다. **앞 Phase를 끝내기 전에 다음 Phase 작업을 시작하지 않는다.**
- 현재 Phase 3(실데이터). 더미 데이터(`lib/mock/`)는 삭제되었고 다시 만들지 않는다.
- 화면 컴포넌트는 `lib/data/`(조회)와 `lib/actions/`(변경)만 호출한다. **페이지·컴포넌트에서 Supabase를 직접 쿼리하지 않는다.** (예외: 브라우저 전용인 커버 업로드 `lib/storage/upload-event-cover.ts`, Realtime 구독 `components/events/participants-live.tsx`, 인증 폼)
  - ✅ `const events = await getMyEvents();` (`lib/data/events.ts` 안에서 Supabase 조회)
  - ❌ 페이지 파일에서 `supabase.from("events")...`
- DB 행(snake_case) → 도메인 타입(camelCase) 변환은 `lib/data/mappers.ts`에서만 한다.
- 모듈 최상위에서 `Date`·`crypto`를 호출하지 않는다(cacheComponents 프리렌더 오류). 현재 시각은 쿠키를 읽은 뒤(Supabase 클라이언트 생성 후) 함수 안에서 만든다.
- Server Action은 `types/api.ts`의 `ActionResult<T>`를 반환한다. 입력은 `unknown`으로 받아 `lib/schemas/`(Zod)로 다시 검증한다.

## 3. 디렉토리 구조 규칙

```
app/
├── page.tsx                          홈(랜딩, 공개)
├── auth/                             인증 (구현 완료, callback = OAuth, confirm = 이메일 OTP, 공개)
├── (main)/                           주최자·참여자 모바일 영역 (MobileShell + 하단 내비)
│   ├── events/page.tsx               내 이벤트 목록
│   ├── events/new/page.tsx           이벤트 생성
│   ├── events/[eventId]/page.tsx     이벤트 상세
│   ├── events/[eventId]/edit/        이벤트 수정
│   └── profile/page.tsx              프로필
├── join/[inviteCode]/page.tsx        초대 링크 참여 (공개, 내비 없음)
└── admin/
    ├── page.tsx                      /admin/dashboard로 리디렉션
    ├── login/page.tsx                관리자 로그인 (공개, 사이드바 없음)
    └── (dashboard)/                  관리자 데스크톱 영역 (AdminShell + 사이드바)
        └── dashboard/ events/ users/ analytics/
components/ ui/(shadcn) layout/(셸) navigation/(내비·사이드바) events/(이벤트 공통)
lib/ supabase/ navigation.ts(내비 항목 상수) data/(조회·매퍼·관리자 가드) actions/ schemas/ storage/(커버 이미지)
types/                                domain.ts api.ts state.ts components.ts index.ts
supabase/migrations/                  DB 스키마·RLS·RPC·Storage·Realtime SQL
tasks/                                XXX-description.md 작업 파일
```

- 한 페이지에서만 쓰는 컴포넌트 → 해당 라우트의 `_components/`.
- 두 페이지 이상에서 쓰는 이벤트 컴포넌트 → `components/events/`.
- 내비 항목(하단 내비·관리자 사이드바)은 `lib/navigation.ts` 상수로만 정의하고 컴포넌트에 하드코딩하지 않는다.
- 상태 판정(예정/진행 중/종료) 같은 계산 로직은 컴포넌트 안에 두지 않고 `lib/`의 순수 함수로 둔다.
- 입력 검증 스키마는 `lib/schemas/`에 두고 클라이언트 폼과 Server Action이 같은 스키마를 쓴다.
- 도메인 타입은 `types/`에만 정의한다. 필드명은 camelCase, DB snake_case 매핑은 `lib/data/mappers.ts`에서 처리한다.
- ⚠️ `docs/guides/*.md`는 `src/`·Next.js 15 기준이다. **분류 규칙만 참고하고 경로·버전은 이 문서와 실제 코드를 따른다.**

## 4. 코드 표준

- 주석·문서·커밋 메시지는 **한국어**, 변수·함수·파일명은 **영어**.
- 파일명은 kebab-case(`event-card.tsx`), 컴포넌트는 PascalCase named export(`export function EventCard`). 페이지·레이아웃·route 파일만 default export.
- 타입만 가져올 때 `import type` 또는 `import { type X }`를 쓴다(ESLint `consistent-type-imports`).
- 의도적인 미사용 변수는 `_` 접두어.
- 클래스 결합은 `cn()`(`lib/utils.ts`), 변형은 `cva`. Tailwind 클래스 순서는 Prettier 플러그인이 정렬하므로 손으로 맞추지 않는다.
- 사용자에게 보이는 문구는 기존 인증 화면이 영어이므로, 새 화면 문구 언어는 같은 Task 안에서 통일한다(혼용 금지).

## 5. Next.js 16 규칙

- 코드 작성 전 `node_modules/next/dist/docs/`의 관련 문서를 확인한다(`AGENTS.md`).
- 미들웨어 파일은 `middleware.ts`가 아니라 **루트 `proxy.ts`**(`export async function proxy`)다. 세션 갱신·접근 제어 로직은 `lib/supabase/proxy.ts`의 `updateSession`에 있다.
- 페이지의 `params`, `searchParams`는 Promise다. `await` 후 사용한다.
- ⚠️ `next.config.ts`에 **`cacheComponents: true`**가 켜져 있다. `params`·`searchParams`·`cookies()`·Supabase 세션 조회는 반드시 `<Suspense>` 안의 async 컴포넌트에서 읽는다. 페이지 함수 자체는 동기로 두고 Promise를 자식에 넘긴다.
  - ✅ `export default function Page({ params }: PageProps<"/events/[eventId]">) { return <Suspense><Detail params={params} /></Suspense>; }`
  - ❌ `export default async function Page({ params }) { const { eventId } = await params; ... }` (런타임 오류 "runtime data during prerendering")
- 페이지·레이아웃 props 타입은 전역 헬퍼 `PageProps<"/경로">`, `LayoutProps<"/경로">`를 쓴다(라우트 그룹 폴더는 경로에서 뺀다).
- `npm run typecheck`는 `next typegen` 후 `tsc`를 실행한다. 라우트를 추가하면 타입 생성이 필요하다.

## 6. Supabase 규칙

- 서버(서버 컴포넌트·Server Action·Route Handler)는 `@/lib/supabase/server`의 `createClient()`를 **함수 안에서 매번** 호출한다. 전역 변수에 담지 않는다.
- 클라이언트 컴포넌트는 `@/lib/supabase/client`의 `createClient()`를 쓴다.
- 환경 변수는 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`만 쓴다. service role 키를 코드에 넣지 않는다.
- 로그인 없이 접근해야 하는 경로를 추가하면 `lib/supabase/proxy.ts`의 `PUBLIC_PATH_PREFIXES`를 함께 수정한다(현재 공개: `/`, `/auth`, `/join`, `/admin/login`).
- 관리자 영역(`/admin/*`)은 `proxy.ts`가 `profiles.role = 'admin'`을 확인하고(아니면 `/admin/login?error=forbidden`), `lib/data/admin.ts`·`lib/actions/admin.ts`도 `requireAdmin()`/`getAdminViewer()`로 다시 확인한다. 관리자 지정은 DB에서 `profiles.role`을 바꾼다(앱 UI 없음).
- Supabase **무료 플랜** 기능만 쓴다. Storage 이미지 변환, 유출 비밀번호 보호 등 유료 기능에 의존하지 않는다.
- 가입 메타데이터의 이름 키는 **`name`**이다. `handle_new_user` 트리거가 `name → full_name → user_name` 순으로 `profiles.display_name`을, `avatar_url → picture` 순으로 `avatar_url`을 채운다. 키를 바꾸면 트리거도 함께 바꾼다.
- OAuth 리디렉션은 `app/auth/callback/route.ts`를 거친다. 리디렉션 경로를 바꾸면 Supabase 대시보드 Redirect URLs 등록이 필요하다고 사용자에게 알린다.
- Phase 3 이후 DB 변경 규칙:
  - 스키마 변경은 `supabase/migrations/`의 SQL과 Supabase MCP `apply_migration`으로 한다. `execute_sql`로 DDL을 실행하지 않는다.
  - 모든 `public` 테이블은 RLS를 켜고 정책을 함께 만든다. 원칙: 이벤트 데이터는 주최자·참여자만 읽고, 쓰기는 주최자만, 관리자는 조회·삭제.
  - 정책에서 다른 테이블을 확인할 때는 `private` 스키마의 security definer 헬퍼(`is_admin`, `is_event_member`, `is_event_host`, `shares_event_with`)를 쓴다(RLS 재귀 방지, API 비노출).
  - 비참여자 초대 미리보기·참여, 관리자 집계·사용자 삭제는 `public`의 security definer RPC로 하고, 함수 안에서 로그인·관리자 여부를 먼저 확인한다. advisors의 해당 RPC 노출 경고는 의도된 것이다.
  - 이벤트 상태는 컬럼으로 저장하지 않는다. 필터는 `lib/data/status-filter.ts`(한국 시간 날짜 범위)를 쓴다.
  - 스키마 변경 후 `lib/supabase/database.types.ts`를 다시 생성하고 `types/` 매핑을 갱신한다.
  - 변경 후 `get_advisors`로 보안 경고를 확인한다.

## 7. 파일 연동 규칙 (함께 수정)

| 변경                     | 함께 수정할 파일                                                                                |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| 기능 추가·삭제·변경      | `docs/PRD.md`의 기능 명세 + 메뉴 구조 + 페이지별 상세 기능, `docs/ROADMAP.md`의 기능 ID 매핑 표 |
| 페이지 추가              | `docs/PRD.md` 페이지별 상세 기능·메뉴 구조, 필요 시 `lib/supabase/proxy.ts` 접근 예외           |
| 도메인 타입 변경         | `types/`, `lib/data/mappers.ts`, `lib/schemas/`, 마이그레이션·`database.types.ts`               |
| Task 완료                | `tasks/XXX-*.md` 체크박스·변경 요약, `docs/ROADMAP.md` ✅ 표시                                  |
| 수익·타겟·핵심 가치 변경 | `docs/LEANCANVAS.md`                                                                            |
| shadcn 컴포넌트 추가     | shadcn CLI 또는 shadcn MCP로 `components/ui/`에 추가. 직접 작성하지 않는다                      |
| 패키지 추가              | `package.json`·`package-lock.json`(npm 사용)                                                    |

### shadcn 컴포넌트 추가 시 주의

- `npx shadcn@latest add <이름>` 실행 시 기존 파일 덮어쓰기 질문에는 **N**으로 답한다(`yes n | npx shadcn@latest add ...`).
- 추가 후 반드시 고친다:
  - `import { cn } from "cn"` → `import { cn } from "@/lib/utils"` (npm `cn` 패키지가 설치되면 제거)
  - 색상은 테마 토큰(`bg-primary`, `bg-sidebar` 등)만 쓰고 새 색상 토큰을 추가하지 않는다. 테마 값은 `app/globals.css`에서만 바꾼다. 인라인 스타일은 `var(--색상)` 그대로 쓴다(oklch 값)

## 8. 작업 흐름

1. `docs/ROADMAP.md`에서 다음 Task 확인.
2. `tasks/XXX-description.md` 작성(명세, 관련 파일, 수락 기준, 구현 단계). 비즈니스 로직 Task는 `## 테스트 체크리스트`(Playwright 시나리오) 필수.
3. 구현 → 단계마다 작업 파일 체크박스 갱신.
4. 검증: `npm run check`(typecheck·lint·format), 화면은 Playwright MCP로 확인(모바일 375px 포함), DB는 역할별 RLS 확인.
5. 한 단계를 끝내면 멈추고 사용자 지시를 기다린다.
6. 커밋은 사용자가 요청할 때만, `/git:commit` 형식(`<이모지> <타입>(event-manager): <설명>`)으로. **커밋에 Claude 서명을 넣지 않는다.**

## 9. AI 판단 기준

- 데이터가 필요하다 → Supabase 쿼리를 `lib/data/`에, 변환은 `lib/data/mappers.ts`에. 권한이 필요한 새 조회는 RLS 정책이나 RPC부터 확인한다.
- 컴포넌트 위치 → 한 페이지 전용: `_components/` / 여러 페이지: `components/events/` / 범용 UI: `components/ui/`(shadcn).
- 클라이언트 vs 서버 → 기본은 서버 컴포넌트. 상태·이벤트 핸들러가 필요한 가장 작은 단위만 `"use client"`.
- PRD에 없는 기능 요청 → 구현 전 사용자에게 PRD 반영 여부를 묻는다. `docs/PRD.md`의 '3. MVP 이후 기능'(F101~)은 임의로 구현하지 않는다.
- `docs/guides`와 실제 코드가 다르다 → 실제 코드와 이 문서를 따른다.

## 10. 금지 사항

- ❌ `execute_sql`로 DDL 실행 (마이그레이션 파일 + `apply_migration`만)
- ❌ 더미 데이터(`lib/mock/`) 다시 만들기, 페이지·컴포넌트에서 Supabase 직접 쿼리
- ❌ `middleware.ts` 생성 (이미 `proxy.ts` 사용)
- ❌ `src/` 폴더 생성, `tailwind.config.*`·`postcss.config.*` 생성(Tailwind는 `next.config.ts`의 `@tailwindcss/turbopack` 로더로 처리)
- ❌ `shrimp_data/`(WebGUI.md 포트 자동 변경), `.env.local` 커밋
- ❌ `--no-verify`로 Husky pre-commit 우회
- ❌ 상위 모노레포의 다른 프로젝트 폴더 수정
- ❌ `any` 타입, service role 키 사용
