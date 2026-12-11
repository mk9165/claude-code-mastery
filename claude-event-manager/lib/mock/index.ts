// Phase 2 더미 데이터 진입점. lib/data/·lib/actions/ 안에서만 import한다(페이지·컴포넌트에서 직접 import 금지).
// 모듈 최상위에서 Date를 호출하지 않도록, now를 받아 매 요청마다 생성한다.
import { createMockEvents } from "@/lib/mock/events";
import { getJoinedEventIds } from "@/lib/mock/session-state";
import { createMockUsers, MOCK_VIEWER_ID } from "@/lib/mock/users";

export { MOCK_VIEWER_ID } from "@/lib/mock/users";
export { createDailyStats } from "@/lib/mock/stats";
export { markJoined } from "@/lib/mock/session-state";

/** 요청 시점(now) 기준 더미 저장소 */
export function getMockStore(now: Date) {
  const users = createMockUsers(now);
  const { events, participants } = createMockEvents(now);

  // 이번 개발 서버 실행 중 초대 링크로 참여한 이벤트를 참여자 목록에 반영한다
  for (const eventId of getJoinedEventIds()) {
    const alreadyIn = participants.some(
      (p) => p.eventId === eventId && p.userId === MOCK_VIEWER_ID,
    );
    if (!alreadyIn) {
      participants.push({
        id: `${eventId}-joined`,
        eventId,
        userId: MOCK_VIEWER_ID,
        role: "participant",
        joinedAt: now.toISOString(),
      });
    }
  }

  return { users, events, participants };
}

export type MockStore = ReturnType<typeof getMockStore>;
