// 관리자 조회 함수. Phase 2는 더미 데이터, Phase 3에서 본문만 Supabase 쿼리로 교체한다.
// 관리자 role 확인은 Phase 3(ROADMAP Task 008)에서 추가한다.
import { connection } from "next/server";

import { toDateKey } from "@/lib/format";
import { createDailyStats, getMockStore, type MockStore } from "@/lib/mock";
import type {
  AdminEventFilter,
  AdminEventRow,
  AdminUserFilter,
  AdminUserRow,
  AnalyticsData,
  AnalyticsRange,
  DashboardMetrics,
  PaginatedResult,
} from "@/types/api";

/** 관리자 테이블 페이지당 행 수 */
export const ADMIN_PAGE_SIZE = 20;

const RANGE_DAYS: Record<AnalyticsRange, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

async function loadStore(): Promise<{ store: MockStore; now: Date }> {
  await connection();
  const now = new Date();
  return { store: getMockStore(now), now };
}

/** now 기준 최근 days일(오늘 포함) 안의 날짜인지 */
function isWithinDays(iso: string, now: Date, days: number): boolean {
  const start = new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
  const key = toDateKey(new Date(iso));
  return key >= toDateKey(start) && key <= toDateKey(now);
}

function paginate<T>(items: T[], page = 1): PaginatedResult<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / ADMIN_PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * ADMIN_PAGE_SIZE;
  return {
    items: items.slice(start, start + ADMIN_PAGE_SIZE),
    total: items.length,
    page: current,
    pageSize: ADMIN_PAGE_SIZE,
  };
}

/** 대시보드 주요 지표 (F012) */
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const { store, now } = await loadStore();
  const createdWithin = (items: { createdAt: string }[], days: number) =>
    items.filter((item) => isWithinDays(item.createdAt, now, days)).length;

  return {
    eventsToday: createdWithin(store.events, 1),
    eventsThisWeek: createdWithin(store.events, 7),
    eventsThisMonth: createdWithin(store.events, 30),
    eventsTotal: store.events.length,
    usersToday: createdWithin(store.users, 1),
    usersThisWeek: createdWithin(store.users, 7),
    usersTotal: store.users.length,
  };
}

/** 통계 분석 데이터 (F015) */
export async function getAnalytics(
  range: AnalyticsRange,
): Promise<AnalyticsData> {
  const { store, now } = await loadStore();
  const days = RANGE_DAYS[range];
  const avgParticipants =
    store.events.length === 0
      ? 0
      : Math.round((store.participants.length / store.events.length) * 10) / 10;

  return {
    range,
    eventTrend: createDailyStats(now, days, 1),
    userTrend: createDailyStats(now, days, 2),
    summary: {
      eventsTotal: store.events.length,
      usersTotal: store.users.length,
      avgParticipants,
    },
  };
}

/** 관리자 이벤트 테이블 (F013): 검색·상태·날짜 범위 필터, 정렬, 페이지네이션 */
export async function getAdminEvents(
  filter: AdminEventFilter,
): Promise<PaginatedResult<AdminEventRow>> {
  const { store } = await loadStore();
  const query = filter.query?.trim().toLowerCase() ?? "";

  const rows: AdminEventRow[] = store.events.map((event) => {
    const host = store.users.find((u) => u.id === event.createdBy);
    return {
      ...event,
      host: {
        id: event.createdBy,
        name: host?.name ?? "알 수 없음",
        avatarUrl: host?.avatarUrl ?? null,
      },
      participantCount: store.participants.filter((p) => p.eventId === event.id)
        .length,
    };
  });

  const filtered = rows
    .filter(
      (row) =>
        !query ||
        row.title.toLowerCase().includes(query) ||
        row.host.name.toLowerCase().includes(query),
    )
    .filter(
      (row) =>
        !filter.status ||
        filter.status === "all" ||
        row.status === filter.status,
    )
    .filter((row) => {
      const day = toDateKey(new Date(row.eventDate));
      return (
        (!filter.from || day >= filter.from) && (!filter.to || day <= filter.to)
      );
    })
    .sort((a, b) =>
      filter.sort === "participantCount"
        ? b.participantCount - a.participantCount
        : b.eventDate.localeCompare(a.eventDate),
    );

  return paginate(filtered, filter.page);
}

/** 관리자 사용자 테이블 (F014): 검색·역할 필터, 정렬, 페이지네이션 */
export async function getAdminUsers(
  filter: AdminUserFilter,
): Promise<PaginatedResult<AdminUserRow>> {
  const { store } = await loadStore();
  const query = filter.query?.trim().toLowerCase() ?? "";

  const rows: AdminUserRow[] = store.users.map((user) => ({
    ...user,
    hostedCount: store.events.filter((e) => e.createdBy === user.id).length,
    joinedCount: store.participants.filter(
      (p) => p.userId === user.id && p.role === "participant",
    ).length,
  }));

  const filtered = rows
    .filter(
      (row) =>
        !query ||
        row.name.toLowerCase().includes(query) ||
        row.email.toLowerCase().includes(query),
    )
    .filter(
      (row) =>
        !filter.role || filter.role === "all" || row.role === filter.role,
    )
    .sort((a, b) =>
      filter.sort === "eventCount"
        ? b.hostedCount + b.joinedCount - (a.hostedCount + a.joinedCount)
        : b.createdAt.localeCompare(a.createdAt),
    );

  return paginate(filtered, filter.page);
}
