// 커버 이미지 업로드 (브라우저 전용). 파일을 서버 액션으로 보내지 않고 Storage에 바로 올린다.
import {
  EVENT_COVER_BUCKET,
  getCoverPathFromUrl,
} from "@/lib/storage/event-cover";
import { createClient } from "@/lib/supabase/client";

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** 본인 폴더에 업로드하고 공개 URL을 돌려준다 */
export async function uploadEventCover(file: File): Promise<string> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) throw new Error("로그인이 필요해요");

  const extension = EXTENSION_BY_TYPE[file.type] ?? "img";
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage
    .from(EVENT_COVER_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("커버 이미지를 올리지 못했어요");

  return supabase.storage.from(EVENT_COVER_BUCKET).getPublicUrl(path).data
    .publicUrl;
}

/** 저장에 실패했을 때 방금 올린 이미지를 지운다 (실패해도 무시) */
export async function removeUploadedCover(url: string): Promise<void> {
  const path = getCoverPathFromUrl(url);
  if (!path) return;
  await createClient().storage.from(EVENT_COVER_BUCKET).remove([path]);
}
