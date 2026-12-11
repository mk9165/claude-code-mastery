// 관리자 조회 함수 (F012~F015). 집계는 관리자 전용 RPC, 테이블은 목록용 뷰를 쓴다.
// proxy.ts가 /admin 경로를 막지만, 여기서도 requireAdmin()으로 한 번 더 확인한다.
import { z } from "zod";

import { requireAdmin } from "@/lib/data/admin-guard";
import { toEventSummary, toUser } from "@/lib/data/mappers";
import { applyDateRange, getStatusDateRange } from "@/lib/data/status-filter";
import { createClient } from "@/lib/supabase/server";
import type {
  AdminEventFilter,
  AdminEventRow,
  AdminUserFilter,
  AdminUserRow,
  AnalyticsData,
  AnalyticsRange,
  DailyStat,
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

const DAY_MS = 24 * 60 * 60 * 1000;

/** admin_dashboard_metrics RPC 응답 (json) 검증 */
const dashboardMetricsSchema = z.object({
  eventsToday: z.number(),
  eventsThisWeek: z.number(),
  eventsThisMonth: z.number(),
  eventsTotal: z.number(),
  usersToday: z.number(),
  usersThisWeek: z.number(),
  usersTotal: z.number(),
}) satisfies z.ZodType<DashboardMetrics>;

/** PostgREST or() 필터용 ilike 조건. 와일드카드(%, _)와 따옴표를 이스케이프한다 */
function ilikeAny(columns: string[], keyword: string): string {
  const escaped = keyword
    .replace(/[\\%_]/g, (char) => `\\${char}`)
    .replace(/"/g, '\\"');
  return columns.map((column) => `${column}.ilike."%${escaped}%"`).join(",");
}

/** YYYY-MM-DD(한국 시간) 하루의 시작 ISO 문자열. offsetDays만큼 뒤 날짜 */
function kstDayStartIso(ymd: string, offsetDays = 0): string {
  const start = new Date(`${ymd}T00:00:00+09:00`);
  return new Date(start.getTime() + offsetDays * DAY_MS).toISOString();
}

function clampPage(page: number | undefined, total: number): number {
  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  return Math.min(Math.max(1, page ?? 1), totalPages);
}

function pageRange(page: number): [number, number] {
  const start = (page - 1) * ADMIN_PAGE_SIZE;
  return [start, start + ADMIN_PAGE_SIZE - 1];
}

/** 대시보드 주요 지표 (F012, 한국 시간 기준) */
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_dashboard_metrics");
  if (error) throw new Error(`지표를 불러오지 못했어요: ${error.message}`);
  return dashboardMetricsSchema.parse(data);
}

/** 통계 분석 데이터 (F015) */
export async function getAnalytics(
  range: AnalyticsRange,
): Promise<AnalyticsData> {
  await requireAdmin();
  const supabase = await createClient();

  const [stats, metrics, participants] = await Promise.all([
    supabase.rpc("admin_daily_stats", { days: RANGE_DAYS[range] }),
    supabase.rpc("admin_dashboard_metrics"),
    supabase
      .from("event_participants")
      .select("id", { count: "exact", head: true }),
  ]);
  const error = stats.error ?? metrics.error ?? participants.error;
  if (error) throw new Error(`통계를 불러오지 못했어요: ${error.message}`);

  const { eventsTotal, usersTotal } = dashboardMetricsSchema.parse(
    metrics.data,
  );
  const participantTotal = participants.count ?? 0;
  const toTrend = (key: "events" | "users"): DailyStat[] =>
    (stats.data ?? []).map((row) => ({ date: row.day, count: row[key] }));

  return {
    range,
    eventTrend: toTrend("events"),
    userTrend: toTrend("users"),
    summary: {
      eventsTotal,
      usersTotal,
      avgParticipants:
        eventsTotal === 0
          ? 0
          : Math.round((participantTotal / eventsTotal) * 10) / 10,
    },
  };
}

/** 관리자 이벤트 테이블 (F013): 검색·상태·날짜 범위 필터, 정렬, 페이지네이션 */
export async function getAdminEvents(
  filter: AdminEventFilter,
): Promise<PaginatedResult<AdminEventRow>> {
  await requireAdmin();
  const supabase = await createClient();
  const now = new Date();
  const keyword = filter.query?.trim() ?? "";

  const buildQuery = () => {
    let query = supabase
      .from("event_summaries")
      .select("*", { count: "exact" });
    if (keyword) query = query.or(ilikeAny(["title", "host_name"], keyword));
    if (filter.status && filter.status !== "all") {
      query = applyDateRange(
        query,
        "event_date",
        getStatusDateRange(filter.status, now),
      );
    }
    if (filter.from)
      query = query.gte("event_date", kstDayStartIso(filter.from));
    if (filter.to) query = query.lt("event_date", kstDayStartIso(filter.to, 1));
    return filter.sort === "participantCount"
      ? query
          .order("participant_count", { ascending: false })
          .order("event_date", { ascending: false })
      : query.order("event_date", { ascending: false });
  };

  const fetchPage = (page: number) => buildQuery().range(...pageRange(page));

  let page = Math.max(1, filter.page ?? 1);
  let result = await fetchPage(page);
  // 요청한 페이지가 범위를 넘으면(PGRST103) 마지막 페이지로 다시 조회한다
  if (result.error?.code === "PGRST103") {
    const { count } = await buildQuery().range(0, 0);
    page = clampPage(page, count ?? 0);
    result = await fetchPage(page);
  }
  if (result.error) {
    throw new Error(`이벤트 목록을 불러오지 못했어요: ${result.error.message}`);
  }

  return {
    items: result.data.map((row) => toEventSummary(row, now)),
    total: result.count ?? 0,
    page,
    pageSize: ADMIN_PAGE_SIZE,
  };
}

/** 관리자 사용자 테이블 (F014): 검색·역할 필터, 정렬, 페이지네이션 */
export async function getAdminUsers(
  filter: AdminUserFilter,
): Promise<PaginatedResult<AdminUserRow>> {
  await requireAdmin();
  const supabase = await createClient();
  const keyword = filter.query?.trim() ?? "";

  const buildQuery = () => {
    let query = supabase
      .from("profile_summaries")
      .select("*", { count: "exact" });
    if (keyword) {
      query = query.or(ilikeAny(["display_name", "email"], keyword));
    }
    if (filter.role && filter.role !== "all")
      query = query.eq("role", filter.role);
    return filter.sort === "eventCount"
      ? query
          .order("event_count", { ascending: false })
          .order("created_at", { ascending: false })
      : query.order("created_at", { ascending: false });
  };

  const fetchPage = (page: number) => buildQuery().range(...pageRange(page));

  let page = Math.max(1, filter.page ?? 1);
  let result = await fetchPage(page);
  if (result.error?.code === "PGRST103") {
    const { count } = await buildQuery().range(0, 0);
    page = clampPage(page, count ?? 0);
    result = await fetchPage(page);
  }
  if (result.error) {
    throw new Error(`사용자 목록을 불러오지 못했어요: ${result.error.message}`);
  }

  return {
    items: result.data.map((row) => ({
      ...toUser({
        id: row.id ?? "",
        email: row.email,
        display_name: row.display_name,
        avatar_url: row.avatar_url,
        role: row.role ?? "user",
        created_at: row.created_at ?? "",
        updated_at: row.updated_at ?? "",
      }),
      hostedCount: row.hosted_count ?? 0,
      joinedCount: row.joined_count ?? 0,
    })),
    total: result.count ?? 0,
    page,
    pageSize: ADMIN_PAGE_SIZE,
  };
}
