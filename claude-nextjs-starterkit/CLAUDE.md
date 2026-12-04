# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Next.js 15(App Router) 스타터킷: React 19, TypeScript, Tailwind CSS v4, shadcn/ui(Radix), next-themes. git 루트는 상위 디렉터리(`claude-code-mastery`)이며, npm 명령은 이 디렉터리에서 실행한다. 경로 별칭 `@/*`는 `src/*`를 가리킨다.

## 명령어

Node.js 22 이상 필요.

```bash
npm install
cp .env.example .env.local
npm run dev         # 개발 서버, http://localhost:3000 (Turbopack)
npm run build       # 프로덕션 빌드 (Turbopack)
npm start           # 빌드 결과 실행
npm run lint        # ESLint, 단일 파일: npm run lint -- src/app/page.tsx
npm run typecheck   # tsc --noEmit
npx shadcn add <이름>   # UI 컴포넌트 추가 (package.json에 설치된 버전 사용)
```

- 개발 서버가 켜져 있으면 `npm run build`를 실행하지 않는다. `.next`를 함께 써서 개발 서버가 500을 낸다. 3000번 포트를 먼저 확인한다.
- 테스트 프레임워크는 설정되어 있지 않다. 동작은 `.mcp.json`의 Playwright MCP로 브라우저에서 확인한다. 라이브러리 API는 context7 MCP로 최신 문서를 확인하고, 추가할 컴포넌트와 블록은 shadcn MCP로 찾는다. 여러 단계로 나눠 생각해야 하는 문제는 sequential-thinking MCP를 쓴다.
- shadcn CLI에서 인증서 오류(사내 프록시)가 나면 `NODE_OPTIONS=--use-system-ca`를 설정하고 다시 실행한다. (PowerShell: `$env:NODE_OPTIONS="--use-system-ca"`)

## 아키텍처

- **`src/config/site.ts`가 사이트 전체를 결정한다.** 사이트 이름, 설명, URL, 메뉴가 메타데이터, 헤더, 푸터, 모바일 메뉴, 사이트맵, robots에 쓰인다. `nav`는 사이트맵의 원본이기도 하므로 새 페이지는 `nav`에 있어야 사이트맵에 나오고, `nav`에는 내부 경로만 넣어야 한다. 로그인(`/login`)과 회원가입(`/signup`)은 일부러 `nav`와 사이트맵에서 뺐다.
- **`NEXT_PUBLIC_SITE_URL`은 빌드 시점에 반영된다** (metadataBase, 사이트맵, robots). 배포할 때는 빌드 전에 설정한다. 없으면 localhost를 쓴다.
- **`<main id="main">`은 루트 레이아웃에 있다.** 본문 바로가기 링크, 헤더, 푸터, 테마 프로바이더도 마찬가지다. 페이지, `error.tsx`, `loading.tsx`는 그 안에서 렌더링되므로 `<main>`을 추가하지 않는다. `global-error.tsx`는 레이아웃을 대체하므로 `<html>`/`<body>`/`<main>`을 직접 렌더링하고, 다른 컴포넌트에 의존하지 않아야 한다.
- **페이지와 레이아웃은 서버 컴포넌트다.** `"use client"`는 상호작용이 있는 말단 컴포넌트(테마 전환, 모바일 메뉴, 필요한 UI 프리미티브)와 에러 바운더리에만 쓴다.
- **테마:** `tailwind.config`는 없다. 디자인 토큰은 `src/app/globals.css`의 `:root`와 `.dark`에 있는 CSS 변수이고, `@theme inline`에서 Tailwind 유틸리티로 연결된다. 새 색상 토큰은 세 곳 모두에 추가한다. 다크 모드는 next-themes가 설정하는 `.dark` 클래스로 동작한다. `useTheme()` 값은 hydration 불일치를 일으키므로, 열린 뒤에만 렌더링되는 UI가 아니라면 `theme-toggle.tsx`처럼 `dark:` variant로 테마별 표시를 처리한다.
- **`cn`은 npm 패키지 `cn`에서 온다** (clsx + tailwind-merge를 대체하는 shadcn 패키지). `@/lib/utils`는 다시 내보내기만 하며, 생성된 UI 컴포넌트는 `"cn"`에서 직접 import한다. Radix 프리미티브는 `@radix-ui/react-*`가 아니라 통합 패키지 `radix-ui`에서 가져온다.
- **`src/globals.d.ts`는 지우지 않는다.** 프로젝트의 TypeScript 5에는 없어도 되지만, VS Code에 내장된 TypeScript 6은 이 선언이 없으면 CSS import를 오류(TS2882)로 표시한다.

## 컨벤션

- UI 문구와 코드 주석은 한국어로 쓴다 (`<html lang="ko">`).
- `src/components/ui/`는 shadcn CLI가 생성한 코드다 (스타일 `radix-nova`, 세미콜론 없음). 나머지 코드는 세미콜론을 쓴다. 포매터가 없으므로 수정하는 파일의 스타일을 따른다.
- 커밋은 별도 브랜치 없이 `main`에 바로 하고, `/git:commit`의 형식(이모지 + Conventional Commits, 한국어 설명)을 따른다.
- 코드 구현이나 수정을 마치면 완료를 보고하기 전에 `code-reviewer` 서브에이전트를 실행하고, 🔴 필수 문제는 고친 뒤 다시 리뷰한다. 문서만 바꾼 경우는 제외한다.

## Claude Code 설정

- 설정은 프로젝트 범위(`.mcp.json`, `.claude/settings.json`)에 두고 커밋한다. 전역이나 `settings.local.json`에 넣지 않는다.
- `.claude/settings.json`: 훅과 MCP 서버 승인을 둔다. `enableAllProjectMcpServers`로 `.mcp.json`의 서버를 모두 승인하므로, `.mcp.json`에 서버를 추가하면 따로 묻지 않고 바로 연결된다. 처음 연 폴더는 신뢰 확인을 거친 뒤에 승인이 적용된다.
- `.claude/agents/code-reviewer.md`: 읽기 전용 리뷰 에이전트. 변경을 검토하고 `lint`, `typecheck`를 실행한 뒤 결과만 보고한다.
- `.claude/commands/git/commit.md`: `/git:commit` 커밋 명령.
- `.claude/hooks/slack-notify.mjs`: 권한 요청(`Notification`)과 작업 종료(`Stop`) 때 슬랙으로 알린다. 웹훅 URL은 환경 변수 `SLACK_WEBHOOK_URL` 또는 `.env.local`에서 읽는다. 알림 실패가 작업을 막지 않도록 항상 종료 코드 0으로 끝나야 한다.
