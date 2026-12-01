export const siteConfig = {
  name: "Next Starter",
  description: "Next.js 15, Tailwind CSS v4, shadcn/ui로 구성한 웹 스타터킷",
  // 배포 환경에서는 NEXT_PUBLIC_SITE_URL을 설정하세요. (빌드 시점에 반영됩니다)
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  nav: [
    { label: "홈", href: "/" },
    { label: "컴포넌트", href: "/components" },
    { label: "예제", href: "/examples" },
    { label: "문서", href: "/docs" },
  ],
};
