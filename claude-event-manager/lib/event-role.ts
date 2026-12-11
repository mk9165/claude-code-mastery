import type { EventParticipant, GatherEvent } from "@/types/domain";
import type { EventRoleView } from "@/types/state";

/**
 * 현재 사용자가 이벤트에서 어떤 권한으로 화면을 보는지 판정한다.
 * 주최자(host) → 참여자(participant) → 그 외(guest) 순서.
 */
export function getEventRole(
  event: Pick<GatherEvent, "createdBy">,
  participants: Pick<EventParticipant, "userId">[],
  viewerId: string | null,
): EventRoleView {
  if (!viewerId) return "guest";
  if (event.createdBy === viewerId) return "host";
  if (participants.some((p) => p.userId === viewerId)) return "participant";
  return "guest";
}
