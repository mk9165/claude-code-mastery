import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

// 로그인 성공 후 이동할 경로
const AFTER_SIGN_IN_PATH = "/protected";

/**
 * OAuth(Google 등) 로그인 콜백
 * Supabase가 구글 인증을 마친 뒤 `?code=...`를 붙여 이 경로로 돌려보내면,
 * PKCE code를 세션으로 교환해 쿠키에 저장한다.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // 사용자가 구글 동의 화면에서 취소하는 등 제공자 쪽 오류
  const providerError =
    searchParams.get("error_description") ?? searchParams.get("error");
  if (providerError) {
    return redirectToError(origin, providerError);
  }

  if (!code) {
    return redirectToError(origin, "No authorization code");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return redirectToError(origin, error.message);
  }

  return NextResponse.redirect(
    `${getBaseUrl(request, origin)}${AFTER_SIGN_IN_PATH}`,
  );
}

// 배포 환경에서 로드밸런서 뒤에 있으면 원래 호스트로 돌려보낸다
function getBaseUrl(request: NextRequest, origin: string) {
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (process.env.NODE_ENV !== "development" && forwardedHost) {
    return `https://${forwardedHost}`;
  }
  return origin;
}

function redirectToError(origin: string, message: string) {
  const url = new URL("/auth/error", origin);
  url.searchParams.set("error", message);
  return NextResponse.redirect(url);
}
