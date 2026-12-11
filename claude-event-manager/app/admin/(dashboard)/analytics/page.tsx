import { CalendarCheck, Users, UsersRound } from "lucide-react";
import { Suspense } from "react";

import { MetricCard } from "@/components/admin/metric-card";
import { RangeSelect } from "@/components/admin/range-select";
import { TrendChart } from "@/components/admin/trend-chart";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getAnalytics } from "@/lib/data/admin";
import { formatShortDate } from "@/lib/format";
import type { AnalyticsRange, DailyStat } from "@/types/api";

const RANGES: AnalyticsRange[] = ["7d", "30d", "90d"];

function parseRange(value: string | string[] | undefined): AnalyticsRange {
  return RANGES.find((r) => r === value) ?? "7d";
}

// 서버에서 날짜 라벨을 만들어 차트(클라이언트)에 넘긴다 (시간대 차이로 인한 불일치 방지)
function withLabels(stats: DailyStat[]) {
  return stats.map((stat) => ({ ...stat, label: formatShortDate(stat.date) }));
}

// 관리자 통계 분석 페이지 (F015)
// cacheComponents 규칙: searchParams는 Suspense 안의 async 컴포넌트에서 읽는다.
export default function AdminAnalyticsPage({
  searchParams,
}: PageProps<"/admin/analytics">) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="통계 분석"
        description="이벤트 생성과 사용자 증가 추이"
      />
      <Suspense fallback={<AnalyticsSkeleton />}>
        <AnalyticsSection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AnalyticsSection({
  searchParams,
}: {
  searchParams: PageProps<"/admin/analytics">["searchParams"];
}) {
  const range = parseRange((await searchParams).range);
  const data = await getAnalytics(range);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <RangeSelect value={range} />
      </div>
      <section aria-label="요약 지표" className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="전체 이벤트"
          value={data.summary.eventsTotal}
          icon={CalendarCheck}
        />
        <MetricCard
          label="전체 사용자"
          value={data.summary.usersTotal}
          icon={Users}
        />
        <MetricCard
          label="이벤트당 평균 참여자"
          value={data.summary.avgParticipants}
          icon={UsersRound}
        />
      </section>
      <div className="grid gap-6 xl:grid-cols-2">
        <TrendChart
          title="이벤트 생성 추이"
          data={withLabels(data.eventTrend)}
          unit="개"
        />
        <TrendChart
          title="사용자 증가 추이"
          data={withLabels(data.userTrend)}
          unit="명"
        />
      </div>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-[104px] rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}
