import { Suspense } from "react";

import { SignUpForm } from "@/components/sign-up-form";
import { getSafeNextPath } from "@/lib/auth-redirect";
import { firstParam } from "@/lib/search-params";

// 회원가입 페이지. ?next=는 로그인 화면 링크와 Google 가입 후 이동에 이어서 쓴다.
// cacheComponents 규칙: searchParams는 Suspense 안의 async 컴포넌트에서 읽는다.
export default function Page({ searchParams }: PageProps<"/auth/sign-up">) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<SignUpForm />}>
          <SignUpFormWithNext searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function SignUpFormWithNext({
  searchParams,
}: {
  searchParams: PageProps<"/auth/sign-up">["searchParams"];
}) {
  const next = getSafeNextPath(firstParam((await searchParams).next));
  return <SignUpForm next={next ?? undefined} />;
}
