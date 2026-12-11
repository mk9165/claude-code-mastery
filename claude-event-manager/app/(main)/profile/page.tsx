import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { LogoutButton } from "@/components/logout-button";
import { ProfileForm } from "@/components/profile/profile-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { getViewerProfile } from "@/lib/data/viewer";
import { formatDate } from "@/lib/format";

// 프로필 페이지 (F011)
// cacheComponents 규칙: 세션은 Suspense 안의 async 컴포넌트에서 읽는다.
export default function ProfilePage() {
  return (
    <>
      <PageHeader title="프로필" />
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileSection />
      </Suspense>
    </>
  );
}

async function ProfileSection() {
  const profile = await getViewerProfile();
  // proxy가 비로그인 접근을 막으므로 정상적으로는 도달하지 않는다
  if (!profile) notFound();

  return (
    <div className="space-y-6">
      <section className="flex flex-col items-center gap-3 rounded-2xl bg-card p-6 shadow-md">
        <UserAvatar user={profile} size="lg" className="size-20 text-2xl" />
        <div className="text-center">
          <p className="text-lg font-bold">{profile.name}</p>
          <p className="text-sm text-muted-foreground">
            {formatDate(profile.createdAt)} 가입
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <ProfileForm defaultName={profile.name} />
        <div className="space-y-2">
          <p className="text-sm font-medium">이메일</p>
          <p className="rounded-md border bg-muted px-3 py-3 text-sm text-muted-foreground">
            {profile.email}
          </p>
          <p className="text-xs text-muted-foreground">
            Google 계정 이메일은 변경할 수 없어요.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-between rounded-2xl border p-4">
        <div>
          <p className="font-medium">화면 테마</p>
          <p className="text-sm text-muted-foreground">
            라이트 / 다크 / 시스템
          </p>
        </div>
        <ThemeToggle />
      </section>

      <LogoutButton />
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-44 w-full rounded-2xl" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
