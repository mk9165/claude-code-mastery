"use server";

// 프로필 수정 Server Action (F011).
// Phase 2는 검증만 하고 저장하지 않는다. Phase 3에서 users 테이블 update로 교체한다.
import { invalidInput } from "@/lib/actions/helpers";
import { getViewer } from "@/lib/data/viewer";
import { profileFormSchema } from "@/lib/schemas/profile";
import type { ActionResult } from "@/types/api";

/** 이름 변경 */
export async function updateProfile(
  input: unknown,
): Promise<ActionResult<{ name: string }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "로그인이 필요해요" };

  const parsed = profileFormSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  return { ok: true, data: { name: parsed.data.name } };
}
