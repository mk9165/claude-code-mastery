import { Suspense } from "react";

import { LoginForm } from "@/components/login-form";
import { getSafeNextPath } from "@/lib/auth-redirect";
import { firstParam } from "@/lib/search-params";

// 로그인 페이지. ?next=/join/... 로 들어오면 로그인 후 그 경로로 돌아간다.
// cacheComponents 규칙: searchParams는 Suspense 안의 async 컴포넌트에서 읽는다.
export default function Page({ searchParams }: PageProps<"/auth/login">) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<LoginForm />}>
          <LoginFormWithNext searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginFormWithNext({
  searchParams,
}: {
  searchParams: PageProps<"/auth/login">["searchParams"];
}) {
  const next = getSafeNextPath(firstParam((await searchParams).next));
  return <LoginForm next={next ?? undefined} />;
}
