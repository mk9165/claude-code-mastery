import { getMockStore, MOCK_VIEWER_ID } from "@/lib/mock";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@/types/domain";
import type { Viewer } from "@/types/state";

/**
 * 현재 로그인 사용자의 전체 정보.
 * Phase 2: 로그인 여부는 실제 Supabase 세션으로 판단하고, 사용자 정보는 더미 사용자(u1)를 쓴다.
 * Phase 3: users 테이블에서 세션 사용자 행을 조회하도록 본문만 교체한다.
 */
export async function getViewerProfile(): Promise<User | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;

  // 쿠키 읽기 이후라 현재 시각 사용이 안전하다 (cacheComponents)
  const store = getMockStore(new Date());
  return store.users.find((user) => user.id === MOCK_VIEWER_ID) ?? null;
}

/** 현재 로그인 사용자 요약. 비로그인이면 null */
export async function getViewer(): Promise<Viewer> {
  const user = await getViewerProfile();
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role,
  };
}
