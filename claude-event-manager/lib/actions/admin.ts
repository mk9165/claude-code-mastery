"use server";

// 관리자 삭제 Server Action (F013, F014).
// Phase 2는 확인 흐름만 제공하고 저장하지 않는다. Phase 3에서 관리자 role 확인과 실제 delete로 교체한다.
import { getViewer } from "@/lib/data/viewer";
import type { ActionResult } from "@/types/api";

/** 이벤트 삭제 (관리자) */
export async function deleteEventAsAdmin(
  eventId: string,
): Promise<ActionResult<{ id: string }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "로그인이 필요해요" };
  return { ok: true, data: { id: eventId } };
}

/** 사용자 삭제 (관리자). 본인 계정은 삭제할 수 없다 */
export async function deleteUserAsAdmin(
  userId: string,
): Promise<ActionResult<{ id: string }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "로그인이 필요해요" };
  if (viewer.id === userId) {
    return { ok: false, error: "본인 계정은 삭제할 수 없어요" };
  }
  return { ok: true, data: { id: userId } };
}
