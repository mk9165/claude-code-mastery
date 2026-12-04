import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "문서",
  description: "스타터킷 설치와 사용 방법",
};

const sections = [
  {
    id: "start",
    title: "시작하기",
    body: "Node.js 22 이상이 필요합니다. 실행한 뒤 http://localhost:3000 에서 확인하세요.",
    code: `npm install
cp .env.example .env.local
npm run dev`,
  },
  {
    id: "commands",
    title: "명령어",
    body: "개발과 배포에 사용하는 명령어입니다.",
    code: `npm run dev        # 개발 서버
npm run build      # 프로덕션 빌드
npm start          # 빌드 결과 실행
npm run lint       # ESLint
npm run typecheck  # 타입 검사`,
  },
  {
    id: "structure",
    title: "폴더 구조",
    body: "페이지는 app, 재사용하는 컴포넌트는 components에 둡니다.",
    code: `src/
  app/             페이지, 레이아웃, 에러/로딩/404, sitemap, robots
  components/
    ui/            shadcn/ui 컴포넌트
    layout/        헤더, 푸터, 모바일 메뉴
    home/          랜딩 섹션
    examples/      예제 페이지용 컴포넌트
    auth/          로그인, 회원가입 폼
  config/site.ts   사이트 이름, 설명, URL, 메뉴
  lib/utils.ts     cn()`,
  },
  {
    id: "page",
    title: "페이지 추가",
    body: "app 폴더에 page.tsx를 만들고 site.ts의 nav에 추가하면 헤더, 푸터, 모바일 메뉴와 사이트맵에 나타납니다. nav에는 내부 경로만 넣으세요.",
    code: `// src/app/about/page.tsx
export default function AboutPage() {
  return <h1>소개</h1>;
}

// src/config/site.ts의 nav
{ label: "소개", href: "/about" },`,
  },
  {
    id: "component",
    title: "컴포넌트 추가",
    body: "shadcn CLI가 src/components/ui에 코드를 생성합니다. 사내 프록시 인증서 오류가 나면 NODE_OPTIONS=--use-system-ca를 설정하고 다시 실행하세요.",
    code: "npx shadcn add accordion",
  },
  {
    id: "theme",
    title: "테마 변경",
    body: "색상과 모서리는 src/app/globals.css의 CSS 변수로 관리합니다. 새 색상 토큰은 세 곳에 모두 추가하세요.",
    code: `@theme inline {
  --color-brand: var(--brand);
}
:root {
  --brand: oklch(0.55 0.2 260);
}
.dark {
  --brand: oklch(0.75 0.15 260);
}`,
  },
  {
    id: "deploy",
    title: "배포",
    body: "메타데이터와 사이트맵에 쓰이는 주소는 빌드 시점에 반영됩니다. 빌드하기 전에 환경 변수를 설정하세요.",
    code: "NEXT_PUBLIC_SITE_URL=https://example.com",
  },
];

export default function DocsPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-16 md:grid-cols-[10rem_minmax(0,1fr)]">
      <nav
        aria-label="문서 목차"
        className="self-start text-sm md:sticky md:top-24"
      >
        <ul className="flex flex-wrap gap-x-4 gap-y-2 md:flex-col">
          {sections.map(({ id, title }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="text-muted-foreground hover:text-foreground"
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <article className="min-w-0 space-y-12">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">문서</h1>
          <p className="mt-2 break-keep text-muted-foreground">
            스타터킷을 설치하고 사용하는 방법입니다.
          </p>
        </div>
        {sections.map(({ id, title, body, code }) => (
          <section key={id} id={id} className="scroll-mt-24">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-2 break-keep wrap-anywhere text-muted-foreground">
              {body}
            </p>
            {/* 가로로 넘치는 코드를 키보드로도 스크롤할 수 있게 합니다. */}
            <pre
              tabIndex={0}
              role="region"
              aria-label={`${title} 코드`}
              className="mt-4 overflow-x-auto rounded-lg border bg-muted/50 p-4 font-mono text-sm"
            >
              <code>{code}</code>
            </pre>
          </section>
        ))}
      </article>
    </div>
  );
}
