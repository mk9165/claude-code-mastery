import { toDateKey } from "@/lib/format";
import { daysFromNow, pseudoRandom } from "@/lib/mock/helpers";
import type { DailyStat } from "@/types/api";

/**
 * 최근 days일의 일별 건수 (오늘 포함, 오래된 날짜부터).
 * seed로 이벤트/사용자 계열을 구분하고, 최근일수록 조금씩 늘어나는 추세를 만든다.
 */
export function createDailyStats(
  now: Date,
  days: number,
  seed: number,
): DailyStat[] {
  return Array.from({ length: days }, (_, i) => {
    const offset = i - days + 1;
    const trend = Math.floor((90 + offset) / 20);
    return {
      date: toDateKey(new Date(daysFromNow(now, offset, 12))),
      count: pseudoRandom((90 + offset) * seed, 5) + trend,
    };
  });
}
