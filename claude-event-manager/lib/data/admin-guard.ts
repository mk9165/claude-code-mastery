// 관리자 권한 확인. proxy.ts의 경로 보호와 별개로 데이터·액션에서 한 번 더 확인한다.
import { redirect } from "next/navigation";

import { getViewer } from "@/lib/data/viewer";
import type { Viewer } from "@/types/state";

export const ADMIN_FORBIDDEN_PATH = "/admin/login?error=forbidden";

type AdminViewer = NonNullable<Viewer> & { role: "admin" };

/** 관리자면 사용자 요약, 아니면 null (Server Action용: 오류 결과를 직접 돌려준다) */
export async function getAdminViewer(): Promise<AdminViewer | null> {
  const viewer = await getViewer();
  if (viewer?.role !== "admin") return null;
  return { ...viewer, role: "admin" };
}

/** 관리자가 아니면 관리자 로그인 화면(권한 없음)으로 보낸다 (조회 함수용) */
export async function requireAdmin(): Promise<AdminViewer> {
  const admin = await getAdminViewer();
  if (!admin) redirect(ADMIN_FORBIDDEN_PATH);
  return admin;
}
