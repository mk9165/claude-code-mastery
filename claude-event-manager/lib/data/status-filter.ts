// 이벤트 상태 필터 → event_date 범위 조건 (상태는 저장하지 않고 한국 시간 날짜로 계산한다, F008)
import { toDateKey } from "@/lib/format";
import type { EventStatus } from "@/types/domain";

/** event_date 조건: gte 이상, lt 미만 (ISO 문자열) */
export type EventDateRange = {
  gte?: string;
  lt?: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** 한국 시간 기준 오늘 0시 + offsetDays일의 ISO 문자열 */
function kstDayStart(now: Date, offsetDays: number): string {
  const todayStart = new Date(`${toDateKey(now)}T00:00:00+09:00`);
  return new Date(todayStart.getTime() + offsetDays * DAY_MS).toISOString();
}

/**
 * 상태별 날짜 범위. lib/event-status.ts getEventStatus와 같은 기준이다.
 * - 예정: 내일 0시 이후
 * - 진행 중: 오늘 0시 ~ 내일 0시
 * - 종료: 오늘 0시 이전
 */
export function getStatusDateRange(
  status: EventStatus,
  now: Date,
): EventDateRange {
  const todayStart = kstDayStart(now, 0);
  const tomorrowStart = kstDayStart(now, 1);
  switch (status) {
    case "upcoming":
      return { gte: tomorrowStart };
    case "ongoing":
      return { gte: todayStart, lt: tomorrowStart };
    case "ended":
      return { lt: todayStart };
  }
}

/** Supabase 쿼리에 날짜 범위를 적용한다 (gte·lt를 가진 빌더면 무엇이든) */
export function applyDateRange<
  Q extends {
    gte(column: string, value: string): Q;
    lt(column: string, value: string): Q;
  },
>(query: Q, column: string, range: EventDateRange): Q {
  let result = query;
  if (range.gte) result = result.gte(column, range.gte);
  if (range.lt) result = result.lt(column, range.lt);
  return result;
}
