"use server";

// 초대 링크 참여 Server Action (F004).
// Phase 2는 더미 메모리 상태에만 기록하고, Phase 3에서 event_participants insert로 교체한다.
import { getEventByInviteCode, getViewerRole } from "@/lib/data/events";
import { getViewer } from "@/lib/data/viewer";
import { markJoined } from "@/lib/mock";
import type { ActionResult } from "@/types/api";

/** 초대 코드로 이벤트에 참여한다. 이미 주최·참여 중이면 그대로 성공 처리 */
export async function joinEvent(
  inviteCode: string,
): Promise<ActionResult<{ eventId: string; alreadyJoined: boolean }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "로그인이 필요해요" };

  const event = await getEventByInviteCode(inviteCode);
  if (!event) return { ok: false, error: "유효하지 않은 초대 링크예요" };

  const role = await getViewerRole(event.id);
  if (role !== "guest") {
    return { ok: true, data: { eventId: event.id, alreadyJoined: true } };
  }

  markJoined(event.id);
  return { ok: true, data: { eventId: event.id, alreadyJoined: false } };
}
