// Phase 2 더미 상태: 초대 링크로 참여한 이벤트를 서버 메모리에 기억한다.
// 개발 서버를 재시작하면 초기화된다. Phase 3에서 event_participants insert로 대체하며 이 파일은 삭제한다.

const joinedEventIds = new Set<string>();

/** 현재 사용자가 초대 링크로 참여한 이벤트로 기록 */
export function markJoined(eventId: string): void {
  joinedEventIds.add(eventId);
}

/** 초대 링크로 참여한 이벤트 ID 목록 */
export function getJoinedEventIds(): string[] {
  return [...joinedEventIds];
}
