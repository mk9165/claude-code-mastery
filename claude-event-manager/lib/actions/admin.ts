"use server";

// 관리자 삭제 Server Action (F013, F014). service role 키 없이 RLS(이벤트)와 관리자 전용 RPC(사용자)로 처리한다.
import { revalidatePath } from "next/cache";

import { getAdminViewer } from "@/lib/data/admin-guard";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/api";

const FORBIDDEN: ActionResult<never> = {
  ok: false,
  error: "관리자 권한이 필요해요",
};

/** 관리자 화면 전체를 갱신한다 (지표·통계·테이블) */
function revalidateAdmin() {
  revalidatePath("/admin", "layout");
}

/** 이벤트 삭제 (관리자). 참여자 행은 cascade로 함께 삭제된다 */
export async function deleteEventAsAdmin(
  eventId: string,
): Promise<ActionResult<{ id: string }>> {
  if (!(await getAdminViewer())) return FORBIDDEN;

  const supabase = await createClient();
  const { error, count } = await supabase
    .from("events")
    .delete({ count: "exact" })
    .eq("id", eventId);
  if (error || count === 0) {
    return { ok: false, error: "이벤트를 삭제하지 못했어요" };
  }

  revalidateAdmin();
  return { ok: true, data: { id: eventId } };
}

/** 사용자 삭제 (관리자). 본인 계정은 삭제할 수 없다. 주최한 이벤트와 참여 기록도 함께 삭제된다 */
export async function deleteUserAsAdmin(
  userId: string,
): Promise<ActionResult<{ id: string }>> {
  const admin = await getAdminViewer();
  if (!admin) return FORBIDDEN;
  if (admin.id === userId) {
    return { ok: false, error: "본인 계정은 삭제할 수 없어요" };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_delete_user", {
    target_user_id: userId,
  });
  if (error) return { ok: false, error: "사용자를 삭제하지 못했어요" };

  revalidateAdmin();
  return { ok: true, data: { id: userId } };
}
