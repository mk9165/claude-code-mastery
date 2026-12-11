import {
  BarChart3,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  ChevronRight,
  Ticket,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { MetricCard } from "@/components/admin/metric-card";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardMetrics } from "@/lib/data/admin";

const QUICK_LINKS = [
  { href: "/admin/events", label: "이벤트 관리", icon: Ticket },
  { href: "/admin/users", label: "사용자 관리", icon: UsersRound },
  { href: "/admin/analytics", label: "통계 분석", icon: BarChart3 },
];

// 관리자 대시보드 메인 페이지 (F012)
export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="대시보드" description="플랫폼 주요 지표" />
      <Suspense fallback={<MetricsSkeleton />}>
        <Metrics />
      </Suspense>
      <section aria-labelledby="quick-links" className="space-y-3">
        <h2 id="quick-links" className="text-lg font-bold">
          바로 가기
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-xl bg-card p-4 shadow-sm transition-colors hover:bg-accent"
            >
              <Icon className="size-5 text-primary" aria-hidden />
              <span className="flex-1 font-medium">{label}</span>
              <ChevronRight
                className="size-4 text-muted-foreground"
                aria-hidden
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

async function Metrics() {
  const metrics = await getDashboardMetrics();
  return (
    <div className="space-y-4">
      <section
        aria-label="이벤트 지표"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <MetricCard
          label="오늘 생성된 이벤트"
          value={metrics.eventsToday}
          icon={CalendarPlus}
        />
        <MetricCard
          label="이번 주 생성된 이벤트"
          value={metrics.eventsThisWeek}
          icon={CalendarDays}
        />
        <MetricCard
          label="이번 달 생성된 이벤트"
          value={metrics.eventsThisMonth}
          icon={CalendarRange}
        />
        <MetricCard
          label="전체 이벤트"
          value={metrics.eventsTotal}
          icon={CalendarCheck}
        />
      </section>
      <section
        aria-label="사용자 지표"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <MetricCard
          label="오늘 가입한 사용자"
          value={metrics.usersToday}
          icon={UserPlus}
        />
        <MetricCard
          label="이번 주 가입한 사용자"
          value={metrics.usersThisWeek}
          icon={UsersRound}
        />
        <MetricCard
          label="전체 사용자"
          value={metrics.usersTotal}
          icon={Users}
        />
      </section>
    </div>
  );
}

function MetricsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 7 }, (_, i) => (
        <Skeleton key={i} className="h-[104px] rounded-xl" />
      ))}
    </div>
  );
}
