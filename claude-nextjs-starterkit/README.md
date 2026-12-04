# Next.js 스타터킷

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix) · lucide-react · next-themes

## 시작하기

Node.js 22 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local
npm run dev
```

http://localhost:3000 에서 확인합니다.

| 명령어 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm start` | 빌드 결과 실행 |
| `npm run lint` | ESLint |
| `npm run typecheck` | 타입 검사 |

## 구조

```
src/
  app/                페이지, 레이아웃, 에러/로딩/404, sitemap, robots
  components/
    ui/               shadcn/ui 컴포넌트
    layout/           헤더, 푸터, 모바일 메뉴
    home/             랜딩 섹션
    examples/         예제 페이지용 컴포넌트
    auth/             로그인, 회원가입 폼
  config/site.ts      사이트 이름, 설명, URL, 메뉴
  lib/utils.ts        cn()
```

## 커스터마이징

- **사이트 정보와 메뉴**: `src/config/site.ts`. 메뉴 항목은 사이트맵에도 들어가므로 내부 경로만 추가하세요.
- **배포 URL**: 빌드 전에 `NEXT_PUBLIC_SITE_URL`을 설정하세요. 메타데이터와 사이트맵에 쓰입니다.
- **색상과 모서리**: `src/app/globals.css`의 `:root`와 `.dark`. `tailwind.config` 파일은 사용하지 않습니다.
- **컴포넌트 추가**: `npx shadcn add <이름>`
- **shadcn CLI에서 사내 프록시 인증서 오류가 날 때**: `NODE_OPTIONS=--use-system-ca`를 설정하고 다시 실행하세요. (PowerShell: `$env:NODE_OPTIONS="--use-system-ca"`)
