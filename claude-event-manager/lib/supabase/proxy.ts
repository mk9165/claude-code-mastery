import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { Database } from "@/lib/supabase/database.types";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // With Fluid compute, don't put this client in a global environment
  // variable. Always create a new one on each request.
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;
  const { pathname } = request.nextUrl;

  // 리다이렉트할 때도 갱신된 세션 쿠키를 함께 보낸다
  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone();
    const [targetPath, query] = path.split("?");
    url.pathname = targetPath;
    url.search = query ? `?${query}` : "";
    const response = NextResponse.redirect(url);
    supabaseResponse.cookies
      .getAll()
      .forEach((cookie) => response.cookies.set(cookie));
    return response;
  };

  // 관리자 영역 (F010): 로그인 화면 외에는 role=admin만 들어올 수 있다
  if (isAdminPath(pathname)) {
    const isAdminLogin = pathname === ADMIN_LOGIN_PATH;
    if (!user) {
      return isAdminLogin ? supabaseResponse : redirectTo(ADMIN_LOGIN_PATH);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.sub)
      .maybeSingle();
    const isAdmin = profile?.role === "admin";

    if (isAdminLogin) {
      return isAdmin ? redirectTo("/admin/dashboard") : supabaseResponse;
    }
    if (!isAdmin) return redirectTo(`${ADMIN_LOGIN_PATH}?error=forbidden`);
    return supabaseResponse;
  }

  if (!user && !isPublicPath(pathname)) {
    // 로그인 후 원래 페이지로 돌아오도록 next를 붙인다
    return redirectTo(
      `/auth/login?next=${encodeURIComponent(pathname + request.nextUrl.search)}`,
    );
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse;
}

const ADMIN_LOGIN_PATH = "/admin/login";

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

// 로그인 없이 열 수 있는 경로: 랜딩(/), 인증 화면, 초대 링크 참여 (관리자 영역은 위에서 따로 처리)
const PUBLIC_PATH_PREFIXES = ["/auth", "/join"];

function isPublicPath(pathname: string) {
  return (
    pathname === "/" ||
    PUBLIC_PATH_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  );
}
