"use server";

// 이벤트 변경 Server Action. Phase 2는 입력 검증과 권한 확인만 하고 저장하지 않는다.
// Phase 3(ROADMAP Task 009)에서 본문만 Supabase insert/update/delete로 교체한다.
import { invalidInput } from "@/lib/actions/helpers";
import { getViewerRole } from "@/lib/data/events";
import { getViewer } from "@/lib/data/viewer";
import { eventFormSchema } from "@/lib/schemas/event";
import type { ActionResult } from "@/types/api";

/** Phase 2에서 생성 후 이동할 더미 이벤트 (u1이 주최한 e1) */
const MOCK_CREATED_EVENT_ID = "e1";

/** 이벤트 생성 (F001). 초대 코드 생성은 Phase 3 */
export async function createEvent(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "로그인이 필요해요" };

  const parsed = eventFormSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  return { ok: true, data: { id: MOCK_CREATED_EVENT_ID } };
}

/** 이벤트 수정 (F006, 주최자만) */
export async function updateEvent(
  eventId: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  if ((await getViewerRole(eventId)) !== "host") {
    return { ok: false, error: "주최자만 이벤트를 수정할 수 있어요" };
  }

  const parsed = eventFormSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  return { ok: true, data: { id: eventId } };
}

/** 이벤트 삭제 (F006, 주최자만) */
export async function deleteEvent(eventId: string): Promise<ActionResult> {
  if ((await getViewerRole(eventId)) !== "host") {
    return { ok: false, error: "주최자만 이벤트를 삭제할 수 있어요" };
  }
  return { ok: true, data: undefined };
}
