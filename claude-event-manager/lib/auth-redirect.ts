// 로그인 후 돌아갈 경로(next) 처리. 외부 사이트로 보내는 오픈 리다이렉트를 막기 위해
// 같은 사이트 안의 경로("/"로 시작, "//"·"/\" 제외)만 허용한다.

/** 로그인 후 기본 이동 경로 */
export const DEFAULT_AFTER_SIGN_IN_PATH = "/events";

/** OAuth 왕복 동안 next를 보관하는 쿠키 이름 */
export const AUTH_NEXT_COOKIE = "auth_next";

/** 안전한 내부 경로면 그대로, 아니면 null */
export function getSafeNextPath(
  value: string | null | undefined,
): string | null {
  if (!value || !value.startsWith("/")) return null;
  if (value.startsWith("//") || value.startsWith("/\\")) return null;
  return value;
}

/** 로그인·가입 화면 링크에 next를 이어 붙인다 */
export function withNext(path: string, next: string | undefined): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}
