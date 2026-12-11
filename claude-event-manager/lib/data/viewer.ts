// 현재 로그인 사용자 조회. 요청당 한 번만 DB를 읽도록 React cache로 감싼다.
import { cache } from "react";

import { toUser } from "@/lib/data/mappers";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@/types/domain";
import type { Viewer } from "@/types/state";

/** 현재 로그인 사용자의 전체 정보 (profiles 행). 비로그인이면 null */
export const getViewerProfile = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(`프로필을 불러오지 못했어요: ${error.message}`);
  return data ? toUser(data) : null;
});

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
