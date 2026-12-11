"use server";

// 초대 링크 참여 Server Action (F004). 비참여자는 이벤트를 조회할 수 없으므로
// 초대 코드 확인과 참여 저장을 join_event RPC가 한 번에 처리한다 (중복 참여는 DB unique로 무시).
import { revalidatePath } from "next/cache";

import { getViewer } from "@/lib/data/viewer";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/api";

/** 초대 코드로 이벤트에 참여한다. 이미 주최·참여 중이면 그대로 성공 처리 */
export async function joinEvent(
  inviteCode: string,
): Promise<ActionResult<{ eventId: string; alreadyJoined: boolean }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "로그인이 필요해요" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_event", {
    code: inviteCode,
  });
  const row = data?.[0];
  if (error || !row) {
    // P0002: join_event가 없는 초대 코드에 던지는 오류
    return {
      ok: false,
      error:
        error?.code === "P0002"
          ? "유효하지 않은 초대 링크예요"
          : "참여하지 못했어요. 잠시 후 다시 시도해 주세요",
    };
  }

  revalidatePath("/events");
  revalidatePath(`/events/${row.event_id}`);
  return {
    ok: true,
    data: { eventId: row.event_id, alreadyJoined: row.already_joined },
  };
}
