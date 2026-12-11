import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/empty-state";
import { CreateEventFab } from "@/components/events/create-event-fab";
import { EventCard } from "@/components/events/event-card";
import { EventListFilters } from "@/components/events/event-list-filters";
import { PageHeader } from "@/components/layout/page-header";
import { EventListSkeleton } from "@/components/skeletons/event-card-skeleton";
import { Button } from "@/components/ui/button";
import { getMyEvents } from "@/lib/data/events";
import type { EventListFilter, EventListTab } from "@/types/state";

const STATUS_VALUES: EventListFilter[] = [
  "all",
  "upcoming",
  "ongoing",
  "ended",
];

function parseTab(value: string | string[] | undefined): EventListTab {
  return value === "joined" ? "joined" : "hosting";
}

function parseStatus(value: string | string[] | undefined): EventListFilter {
  return STATUS_VALUES.find((s) => s === value) ?? "all";
}

// 내 이벤트 목록 페이지 (F007, F008)
// cacheComponents 규칙: searchParams는 Suspense 안의 async 컴포넌트에서 읽는다.
export default function MyEventsPage({ searchParams }: PageProps<"/events">) {
  return (
    <>
      <PageHeader title="내 이벤트" />
      <Suspense fallback={<EventListSkeleton />}>
        <EventListSection searchParams={searchParams} />
      </Suspense>
      <CreateEventFab />
    </>
  );
}

async function EventListSection({
  searchParams,
}: {
  searchParams: PageProps<"/events">["searchParams"];
}) {
  const params = await searchParams;
  const tab = parseTab(params.tab);
  const status = parseStatus(params.status);
  const events = await getMyEvents({ tab, status });

  return (
    <div className="space-y-4">
      <EventListFilters tab={tab} status={status} />
      {events.length === 0 ? (
        <EmptyState
          title={
            tab === "hosting"
              ? "아직 만든 이벤트가 없어요"
              : "참여한 이벤트가 없어요"
          }
          description={
            tab === "hosting"
              ? "첫 이벤트를 만들고 초대 링크를 공유해 보세요."
              : "초대 링크를 받으면 여기에 표시돼요."
          }
          action={
            tab === "hosting" ? (
              <Button asChild>
                <Link href="/events/new">새 이벤트 만들기</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="space-y-4">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} href={`/events/${event.id}`} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
