import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Suspense } from "react";

import { GoogleSignInButton } from "@/components/google-sign-in-button";

// 관리자 로그인 페이지 (F010, 사이드바 없음)
// role: admin 확인과 권한 없음 처리(?error=forbidden으로 이동)는 Phase 3(ROADMAP Task 008)에서 연결한다.
export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted px-4">
      <div className="w-full max-w-sm space-y-6 rounded-xl bg-card p-8 text-card-foreground shadow-sm">
        <div className="space-y-2 text-center">
          <ShieldCheck className="mx-auto size-10 text-primary" aria-hidden />
          <h1 className="text-2xl font-bold">Gather 관리자</h1>
          <p className="text-sm text-muted-foreground">
            관리자 계정으로 로그인해 주세요
          </p>
        </div>
        <Suspense fallback={null}>
          <ForbiddenAlert searchParams={searchParams} />
        </Suspense>
        <GoogleSignInButton
          label="Google로 관리자 로그인"
          className="h-12 w-full"
        />
      </div>
    </main>
  );
}

async function ForbiddenAlert({
  searchParams,
}: {
  searchParams: PageProps<"/admin/login">["searchParams"];
}) {
  const { error } = await searchParams;
  if (error !== "forbidden") return null;
  return (
    <p
      role="alert"
      className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      <ShieldAlert className="size-4 shrink-0" aria-hidden />
      관리자 권한이 없습니다
    </p>
  );
}
