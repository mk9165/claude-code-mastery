import { Blocks, Layers, MoonStar, Palette } from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    icon: Layers,
    title: "App Router",
    description: "서버 컴포넌트 기반의 Next.js 15와 TypeScript 구성",
  },
  {
    icon: Palette,
    title: "Tailwind CSS v4",
    description: "설정 파일 없이 globals.css에서 테마 토큰을 관리",
  },
  {
    icon: Blocks,
    title: "shadcn/ui",
    description: "프로젝트 안에서 직접 수정할 수 있는 UI 컴포넌트 11종",
  },
  {
    icon: MoonStar,
    title: "다크 모드",
    description: "라이트, 다크, 시스템 설정을 지원하고 선택을 기억",
  },
];

export function Features() {
  return (
    <section
      aria-labelledby="features-title"
      className="mx-auto max-w-5xl px-4 pb-24"
    >
      <h2 id="features-title" className="text-2xl font-semibold">
        기본 구성
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, description }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="size-5" aria-hidden />
              <CardTitle>{title}</CardTitle>
              <CardDescription className="break-keep">
                {description}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  );
}
