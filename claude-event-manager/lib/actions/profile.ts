"use server";

// 프로필 수정 Server Action (F011). 이름(display_name)만 바꿀 수 있다 (role 등은 DB 권한으로 막혀 있다).
import { revalidatePath } from "next/cache";

import { invalidInput } from "@/lib/actions/helpers";
import { getViewer } from "@/lib/data/viewer";
import { profileFormSchema } from "@/lib/schemas/profile";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/api";

/** 이름 변경 */
export async function updateProfile(
  input: unknown,
): Promise<ActionResult<{ name: string }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "로그인이 필요해요" };

  const parsed = profileFormSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.name })
    .eq("id", viewer.id);
  if (error) return { ok: false, error: "이름을 저장하지 못했어요" };

  // 이름은 프로필·이벤트 상세·목록 어디에나 보이므로 전체 갱신
  revalidatePath("/", "layout");
  return { ok: true, data: { name: parsed.data.name } };
}
