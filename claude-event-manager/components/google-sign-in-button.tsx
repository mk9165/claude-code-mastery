"use client";

import { AUTH_NEXT_COOKIE, getSafeNextPath } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useState } from "react";

/**
 * Google 계정으로 로그인/가입하는 버튼
 * 처음 로그인하면 계정이 자동으로 만들어지고, 가입 트리거가
 * 구글 프로필의 이름·사진을 profiles에 저장한다.
 */
export function GoogleSignInButton({
  label = "Google로 계속하기",
  className,
  next,
}: {
  /** 버튼 문구 */
  label?: string;
  className?: string;
  /** 로그인 후 돌아갈 내부 경로 (예: 초대 페이지) */
  next?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    // redirectTo에 쿼리를 붙이면 Supabase Redirect URLs 허용 목록과 어긋날 수 있어,
    // 돌아갈 경로는 10분짜리 쿠키에 담고 /auth/callback에서 꺼내 쓴다
    const safeNext = getSafeNextPath(next);
    document.cookie = safeNext
      ? `${AUTH_NEXT_COOKIE}=${encodeURIComponent(safeNext)}; path=/; max-age=600; samesite=lax`
      : `${AUTH_NEXT_COOKIE}=; path=/; max-age=0`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        // Supabase 대시보드의 Redirect URLs에 등록되어 있어야 한다
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    // 성공하면 구글 로그인 페이지로 이동하므로 실패했을 때만 상태를 되돌린다
    if (error) {
      setError(error.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-2">
      <Button
        type="button"
        variant="outline"
        className={className ?? "w-full"}
        onClick={handleGoogleSignIn}
        disabled={isLoading}
      >
        <GoogleIcon />
        {isLoading ? "이동 중..." : label}
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}

// 이메일 폼과 소셜 로그인 버튼 사이 구분선
export function AuthDivider({
  labelClassName = "bg-card",
}: {
  /** "또는" 글자 뒤 배경. 놓인 곳의 배경색과 맞춘다 */
  labelClassName?: string;
}) {
  return (
    <div className="relative text-center text-xs uppercase">
      <div className="absolute inset-0 flex items-center">
        <span className="w-full border-t" />
      </div>
      <span className={`relative px-2 text-muted-foreground ${labelClassName}`}>
        또는
      </span>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
