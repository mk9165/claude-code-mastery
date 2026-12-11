import Link from "next/link";
import { Suspense } from "react";

import { DeleteRowButton } from "@/components/admin/delete-row-button";
import { Pagination } from "@/components/admin/pagination";
import { TableToolbar } from "@/components/admin/table-toolbar";
import { EventStatusBadge } from "@/components/events/event-status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAdminEvents } from "@/lib/data/admin";
import { formatDate, formatEventDate } from "@/lib/format";
import { firstParam, parsePage } from "@/lib/search-params";
import type { AdminEventSort, EventStatus } from "@/types";

const STATUSES: EventStatus[] = ["upcoming", "ongoing", "ended"];
const SORTS: AdminEventSort[] = ["eventDate", "participantCount"];

// 관리자 이벤트 관리 페이지 (F013)
// cacheComponents 규칙: searchParams는 Suspense 안의 async 컴포넌트에서 읽는다.
export default function AdminEventsPage({
  searchParams,
}: PageProps<"/admin/events">) {
  return (
    <div className="space-y-6">
      <PageHeader title="이벤트 관리" description="전체 이벤트 조회와 삭제" />
      <Suspense fallback={<TableSkeleton />}>
        <EventsTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EventsTable({
  searchParams,
}: {
  searchParams: PageProps<"/admin/events">["searchParams"];
}) {
  const params = await searchParams;
  const q = firstParam(params.q);
  const status = STATUSES.find((s) => s === firstParam(params.status));
  const sort = SORTS.find((s) => s === firstParam(params.sort));
  const from = firstParam(params.from);
  const to = firstParam(params.to);
  const values = { q, status, sort, from, to };

  const result = await getAdminEvents({
    query: q,
    status,
    sort,
    from,
    to,
    page: parsePage(params.page),
  });
  const totalPages = Math.ceil(result.total / result.pageSize);

  return (
    <div className="space-y-4">
      <TableToolbar
        values={values}
        searchPlaceholder="제목 또는 주최자 검색"
        showDateRange
        selects={[
          {
            name: "status",
            label: "상태 필터",
            options: [
              { value: "all", label: "전체 상태" },
              { value: "upcoming", label: "예정" },
              { value: "ongoing", label: "진행 중" },
              { value: "ended", label: "종료" },
            ],
          },
          {
            name: "sort",
            label: "정렬",
            options: [
              { value: "eventDate", label: "날짜순" },
              { value: "participantCount", label: "참여자순" },
            ],
          },
        ]}
      />

      <p className="text-sm text-muted-foreground">총 {result.total}개</p>

      <div className="overflow-hidden rounded-xl bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-muted/60">
            <TableRow>
              <TableHead>제목</TableHead>
              <TableHead>주최자</TableHead>
              <TableHead>이벤트 날짜</TableHead>
              <TableHead className="text-right">참여자</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>생성일</TableHead>
              <TableHead className="w-14">
                <span className="sr-only">삭제</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-32 text-center text-muted-foreground"
                >
                  조건에 맞는 이벤트가 없어요
                </TableCell>
              </TableRow>
            ) : (
              result.items.map((event) => (
                <TableRow key={event.id} className="h-14">
                  <TableCell className="max-w-64 truncate font-medium">
                    <Link
                      href={`/events/${event.id}`}
                      className="hover:text-primary hover:underline"
                    >
                      {event.title}
                    </Link>
                  </TableCell>
                  <TableCell>{event.host.name}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatEventDate(event.eventDate)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {event.participantCount}
                  </TableCell>
                  <TableCell>
                    <EventStatusBadge status={event.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(event.createdAt)}
                  </TableCell>
                  <TableCell>
                    <DeleteRowButton
                      kind="event"
                      id={event.id}
                      name={event.title}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        basePath="/admin/events"
        values={values}
        page={result.page}
        totalPages={totalPages}
      />
    </div>
  );
}
