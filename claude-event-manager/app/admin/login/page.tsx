import { Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import {
  AuthDivider,
  GoogleSignInButton,
} from "@/components/google-sign-in-button";
import { LogoutButton } from "@/components/logout-button";
import { Button } from "@/components/ui/button";
import { withNext } from "@/lib/auth-redirect";

const ADMIN_HOME_PATH = "/admin/dashboard";

// 관리자 로그인 페이지 (F010, 사이드바 없음)
// 관리자(role=admin)가 로그인하면 proxy.ts가 대시보드로 보내고,
// 관리자가 아닌 계정은 ?error=forbidden으로 이 화면에 돌아온다.
export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted px-4">
      <div className="w-full max-w-sm space-y-6 rounded-xl bg-card p-8 text-card-foreground shadow-xs">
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
          next={ADMIN_HOME_PATH}
        />
        <AuthDivider />
        <Button asChild variant="outline" className="h-12 w-full">
          <Link href={withNext("/auth/login", ADMIN_HOME_PATH)}>
            <Mail aria-hidden />
            이메일로 로그인
          </Link>
        </Button>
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
    <div className="space-y-3">
      <p
        role="alert"
        className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
      >
        <ShieldAlert className="size-4 shrink-0" aria-hidden />
        관리자 권한이 없는 계정이에요
      </p>
      {/* 다른 계정으로 로그인하려면 먼저 로그아웃해야 한다 */}
      <LogoutButton
        redirectTo="/admin/login"
        label="로그아웃하고 다른 계정으로 로그인"
        className="h-10 text-sm"
      />
    </div>
  );
}
