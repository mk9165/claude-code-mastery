import Link from "next/link";

import { cn } from "@/lib/utils";
import type { EventListFilter, EventListTab } from "@/types/state";

const TABS: { value: EventListTab; label: string }[] = [
  { value: "hosting", label: "내가 만든" },
  { value: "joined", label: "참여한" },
];

const STATUS_FILTERS: { value: EventListFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "upcoming", label: "예정" },
  { value: "ongoing", label: "진행 중" },
  { value: "ended", label: "종료" },
];

function buildHref(tab: EventListTab, status: EventListFilter) {
  const params = new URLSearchParams();
  if (tab !== "hosting") params.set("tab", tab);
  if (status !== "all") params.set("status", status);
  const query = params.toString();
  return query ? `/events?${query}` : "/events";
}

type EventListFiltersProps = {
  tab: EventListTab;
  status: EventListFilter;
};

// 내 이벤트 목록의 역할 탭(F007)과 상태 필터(F008). 쿼리스트링 링크로 서버에서 다시 필터링한다.
export function EventListFilters({ tab, status }: EventListFiltersProps) {
  return (
    <div className="space-y-3">
      <nav
        aria-label="이벤트 구분"
        className="grid grid-cols-2 rounded-xl bg-muted p-1"
      >
        {TABS.map((item) => {
          const active = item.value === tab;
          return (
            <Link
              key={item.value}
              href={buildHref(item.value, status)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-lg py-2 text-center text-sm font-medium text-muted-foreground",
                active && "bg-background text-foreground shadow-xs",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <nav aria-label="상태 필터" className="flex gap-2 overflow-x-auto">
        {STATUS_FILTERS.map((item) => {
          const active = item.value === status;
          return (
            <Link
              key={item.value}
              href={buildHref(tab, item.value)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full border px-4 py-1.5 text-sm",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
