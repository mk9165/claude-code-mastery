# Gather

초대 링크 하나로 생일 파티, 워크샵, 세미나 같은 소규모(5~30명) 일회성 이벤트를 관리하는 플랫폼 MVP입니다.

- **주최자**: 이벤트를 만들고, 초대 링크를 공유하고, 참여자를 실시간으로 확인합니다 (모바일 퍼스트).
- **참여자**: 초대 링크를 열어 미리보기 → 로그인 → 참여합니다.
- **관리자**: 데스크톱 대시보드에서 지표·통계를 보고 이벤트·사용자를 관리합니다.

기능 정의는 [`docs/PRD.md`](docs/PRD.md), 개발 진행 상황은 [`docs/ROADMAP.md`](docs/ROADMAP.md)를 기준으로 합니다.

## 진행 상황

| Phase | 내용                                       | 상태                                  |
| ----- | ------------------------------------------ | ------------------------------------- |
| 1     | 애플리케이션 골격 (라우트·레이아웃·타입)   | ✅                                    |
| 2     | UI/UX 완성 (더미 데이터)                   | ✅                                    |
| 3     | DB·RLS·인증 권한·핵심 기능 (Supabase 연동) | 🚧 구현 완료, 브라우저 통합 테스트 중 |
| 4     | 최적화·배포                                | 예정                                  |

## 주요 기능

| ID        | 기능                                                         |
| --------- | ------------------------------------------------------------ |
| F001      | 이벤트 생성 (제목·설명·날짜·장소·커버 이미지)                |
| F002·F003 | 초대 링크 자동 생성, 복사·기기 공유·카카오톡 공유            |
| F004      | 초대 링크 미리보기(비로그인 가능) → 로그인 → 참여            |
| F005      | 참여자 목록 실시간 갱신 (Supabase Realtime)                  |
| F006      | 이벤트 수정·삭제 (주최자만)                                  |
| F007·F008 | 내 이벤트 목록 (주최/참여 탭, 예정·진행 중·종료 필터)        |
| F009      | 커버 이미지 업로드 (Supabase Storage)                        |
| F010·F011 | Google·이메일 로그인 (로그인 후 원래 페이지로 복귀), 프로필  |
| F012~F015 | 관리자 대시보드 지표, 이벤트·사용자 관리 테이블, 통계 그래프 |

## 기술 스택

- **Next.js 16.5** (App Router, `cacheComponents`, `proxy.ts`), **React 19.3** (React Compiler), **TypeScript 5.9**
- **Supabase** (무료 플랜): Auth, PostgreSQL + RLS, Storage, Realtime / `@supabase/ssr`
- **Tailwind CSS v4.3** (설정 파일 없음, `@tailwindcss/turbopack` 로더), **shadcn/ui** (new-york, amethyst-haze 테마)
- React Hook Form + Zod 4, Recharts 3, sonner, next-themes, lucide-react
- ESLint 9, Prettier 3, Husky + lint-staged

## 시작하기

### 1. 패키지 설치

```bash
npm install
```

### 2. 환경 변수

`.env.example`을 `.env.local`로 복사하고 값을 채웁니다.

| 변수                                   | 설명                                                                 |
| -------------------------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase 프로젝트 URL (프로젝트 설정 > API)                          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable(anon) 키                                        |
| `NEXT_PUBLIC_KAKAO_JS_KEY`             | (선택) Kakao Developers JavaScript 키. 비우면 카카오톡 공유 비활성화 |

> service role 키는 사용하지 않습니다. 관리자 기능도 RLS와 DB 함수(RPC)로 처리합니다.

### 3. 데이터베이스

`supabase/migrations/`의 SQL을 파일명 순서대로 Supabase 프로젝트에 적용합니다 (Supabase MCP `apply_migration` 또는 대시보드 SQL Editor).

| 파일                                        | 내용                                                          |
| ------------------------------------------- | ------------------------------------------------------------- |
| `..._create_events_schema.sql`              | profiles.role, events, event_participants, 트리거, 인덱스, 뷰 |
| `..._rls_policies_and_rpc.sql`              | RLS 정책, 권한 헬퍼(private 스키마), RPC 함수                 |
| `..._event_covers_storage_and_realtime.sql` | event-covers 버킷·정책, Realtime 발행                         |

> `profiles` 테이블과 가입 트리거(`handle_new_user`)는 이 마이그레이션보다 먼저 만들어져 있어야 합니다.

관리자 계정은 앱에서 지정할 수 없습니다. 가입 후 SQL로 역할을 바꿉니다.

```sql
update public.profiles set role = 'admin' where email = '관리자 이메일';
```

### 4. Supabase 대시보드 설정

- **Authentication > Providers**: Google 사용 설정 (Google Cloud OAuth 클라이언트 ID·Secret)
- **Authentication > URL Configuration**: Redirect URLs에 `http://localhost:3000/auth/callback` (배포 시 배포 도메인도) 추가

### 5. 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 확인합니다. 관리자 화면은 `/admin`입니다.

## 스크립트

| 명령                   | 설명                                    |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | 개발 서버                               |
| `npm run build`        | 프로덕션 빌드                           |
| `npm run typecheck`    | 라우트 타입 생성 후 `tsc --noEmit`      |
| `npm run lint`         | ESLint                                  |
| `npm run format:check` | Prettier 검사 (`npm run format`로 수정) |
| `npm run check`        | typecheck + lint + format:check         |

## 폴더 구조

```
app/
├── page.tsx                    랜딩 (공개)
├── auth/                       로그인·가입·OAuth 콜백 (공개)
├── (main)/                     주최자·참여자 모바일 영역 (하단 내비)
│   ├── events/                 내 이벤트 목록 · new · [eventId] · [eventId]/edit
│   └── profile/                프로필
├── join/[inviteCode]/          초대 링크 참여 (공개)
└── admin/                      관리자 (login 공개, (dashboard)/ 는 role=admin만)
components/
├── ui/                         shadcn/ui
├── events/ admin/ layout/ navigation/ skeletons/
lib/
├── data/                       조회 함수 (Supabase 쿼리, 행→도메인 매퍼, 관리자 가드)
├── actions/                    Server Action (생성·수정·삭제·참여·프로필·관리자)
├── schemas/                    Zod 스키마 (폼과 Server Action 공용)
├── storage/                    커버 이미지 경로 규칙·업로드
└── supabase/                   클라이언트(server·client·proxy), database.types.ts
types/                          도메인·API·상태·컴포넌트 타입
supabase/migrations/            DB 마이그레이션 SQL
proxy.ts                        세션 갱신·접근 제어 (Next.js 16의 middleware)
```

화면은 `lib/data/`(조회)와 `lib/actions/`(변경)만 호출하고 Supabase를 직접 쿼리하지 않습니다.

## DB 구조

### 테이블

| 테이블               | 설명                                                                            |
| -------------------- | ------------------------------------------------------------------------------- |
| `profiles`           | 사용자 (`auth.users`와 1:1). `role`: `user` \| `admin`, 사용자가 직접 수정 불가 |
| `events`             | 이벤트. `invite_code`는 DB가 8자로 생성. **상태는 저장하지 않고 날짜로 계산**   |
| `event_participants` | 참여자. 주최자도 `host` 행으로 자동 등록. `(event_id, user_id)` UNIQUE          |

목록용 뷰: `event_summaries`(참여자 수·주최자 정보), `profile_summaries`(주최·참여 수). 둘 다 `security_invoker`라 조회자의 RLS를 따릅니다.

### 권한 (RLS)

| 대상                 | 조회                         | 생성             | 수정              | 삭제          |
| -------------------- | ---------------------------- | ---------------- | ----------------- | ------------- |
| events               | 주최자·참여자·관리자         | 로그인 사용자    | 주최자            | 주최자·관리자 |
| event_participants   | 같은 이벤트 멤버·관리자      | `join_event` RPC | -                 | 관리자        |
| profiles             | 본인·같은 이벤트 멤버·관리자 | 가입 트리거      | 본인(이름·사진만) | 계정 삭제 시  |
| Storage event-covers | 공개 URL                     | 본인 폴더        | 본인 폴더         | 본인 폴더     |

### RPC 함수

| 함수                             | 호출 가능               | 설명                                         |
| -------------------------------- | ----------------------- | -------------------------------------------- |
| `get_event_invite_preview(code)` | 비로그인·로그인         | 초대 미리보기 (제목·일시·장소·주최자·인원)   |
| `join_event(code)`               | 로그인                  | 참여. 이미 참여 중이면 `already_joined=true` |
| `admin_dashboard_metrics()`      | 관리자                  | 오늘·7일·30일·전체 이벤트/가입 수 (KST)      |
| `admin_daily_stats(days)`        | 관리자                  | KST 일별 이벤트 생성·가입 수                 |
| `admin_delete_user(uuid)`        | 관리자 (본인 삭제 불가) | 사용자 삭제, 관련 이벤트·참여 기록 함께 삭제 |

## 문서

- [`docs/PRD.md`](docs/PRD.md) — 기능 명세, 페이지별 기능, 데이터 모델
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — Phase·Task별 진행 상황
- [`docs/LEANCANVAS.md`](docs/LEANCANVAS.md) — 린 캔버스
- [`shrimp-rules.md`](shrimp-rules.md) — AI 에이전트 작업 규칙 (Next.js 16·Supabase·커밋 규칙)
