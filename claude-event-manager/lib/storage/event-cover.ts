// 커버 이미지 Storage 경로 규칙 (서버·클라이언트 공용). 파일 경로는 <사용자 id>/<파일명>이다 (F009).

export const EVENT_COVER_BUCKET = "event-covers";

/** 업로드 가능한 최대 크기 (버킷 설정과 같다) */
export const MAX_COVER_BYTES = 5 * 1024 * 1024;

/** 버킷이 허용하는 이미지 형식 (버킷 allowed_mime_types와 같다) */
export const COVER_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

function getPublicBaseUrl(): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${EVENT_COVER_BUCKET}/`;
}

/** 공개 URL → 버킷 안 경로. 이 버킷의 URL이 아니면 null */
export function getCoverPathFromUrl(url: string): string | null {
  const base = getPublicBaseUrl();
  if (!url.startsWith(base)) return null;
  return decodeURIComponent(url.slice(base.length)) || null;
}

/** 사용자 본인 폴더에 올린 커버 이미지 URL인지 */
export function isOwnCoverUrl(url: string, userId: string): boolean {
  const path = getCoverPathFromUrl(url);
  return path !== null && path.startsWith(`${userId}/`) && !path.includes("..");
}
