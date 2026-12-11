import {
  CalendarPlus,
  Link2,
  type LucideIcon,
  Share2,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

type Feature = { icon: LucideIcon; title: string; description: string };

const FEATURES: Feature[] = [
  {
    icon: CalendarPlus,
    title: "30초 이벤트 만들기",
    description: "제목, 날짜, 장소만 입력하면 바로 이벤트 페이지가 생겨요.",
  },
  {
    icon: Link2,
    title: "링크 하나로 초대",
    description: "자동으로 만들어진 초대 링크를 카톡방에 붙여 넣기만 하세요.",
  },
  {
    icon: Users,
    title: "참여자 한눈에",
    description: "누가 오는지 참여자 목록이 자동으로 정리돼요.",
  },
];

const STEPS: { role: string; icon: LucideIcon; steps: string[] }[] = [
  {
    role: "주최자",
    icon: Share2,
    steps: ["이벤트 만들기", "초대 링크 공유", "참여자 확인"],
  },
  {
    role: "참여자",
    icon: UserCheck,
    steps: [
      "초대 링크 열기",
      "Google 또는 이메일로 로그인",
      "참여하기 누르면 끝",
    ],
  },
];

// 홈(랜딩) 페이지 (F001 서비스 소개)
export default function Home() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <span className="text-lg font-bold text-primary">Gather</span>
        <ThemeToggle />
      </header>

      <main className="mx-auto max-w-3xl space-y-12 px-4 pb-16">
        <section className="space-y-5 pt-10 text-center">
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
            초대 링크 하나로
            <br />
            모임 준비 끝
          </h1>
          <p className="text-muted-foreground">
            생일 파티, 워크샵, 세미나까지. 5~30명 소규모 이벤트를 가장 간편하게
            관리하세요.
          </p>
          {/* 로그인 상태면 내 이벤트로, 아니면 proxy가 로그인 페이지로 보낸다 */}
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/events">시작하기</Link>
          </Button>
        </section>

        <section aria-labelledby="features" className="space-y-4">
          <h2 id="features" className="text-xl font-bold">
            Gather로 할 수 있는 일
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="rounded-2xl bg-card p-4 text-card-foreground shadow-md"
              >
                <Icon className="size-6 text-primary" aria-hidden />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-to" className="space-y-4">
          <h2 id="how-to" className="text-xl font-bold">
            이렇게 사용해요
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {STEPS.map(({ role, icon: Icon, steps }) => (
              <div key={role} className="rounded-2xl border p-4">
                <p className="flex items-center gap-2 font-semibold">
                  <Icon className="size-5 text-primary" aria-hidden />
                  {role}
                </p>
                <ol className="mt-3 space-y-2">
                  {steps.map((step, index) => (
                    <li key={step} className="flex items-center gap-3 text-sm">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
