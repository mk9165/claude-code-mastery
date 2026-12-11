import { toDateKey } from "@/lib/format";
import type { EventStatus } from "@/types/domain";

/**
 * 이벤트 날짜로 상태를 판정한다 (F008, 한국 시간 기준 날짜 비교).
 * 이벤트 당일은 진행 중, 이전은 종료, 이후는 예정.
 */
export function getEventStatus(eventDate: string, now: Date): EventStatus {
  const eventDay = toDateKey(new Date(eventDate));
  const today = toDateKey(now);
  if (eventDay === today) return "ongoing";
  return eventDay < today ? "ended" : "upcoming";
}

/** 상태별 표시 이름 */
export const EVENT_STATUS_LABEL: Record<EventStatus, string> = {
  upcoming: "예정",
  ongoing: "진행 중",
  ended: "종료",
};
