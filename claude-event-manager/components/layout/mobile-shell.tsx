import { Suspense } from "react";

import { BottomNav, BottomNavLinks } from "@/components/navigation/bottom-nav";

type MobileShellProps = {
  children: React.ReactNode;
};

// 주최자·참여자 영역 공통 셸: 단일 컬럼 모바일 레이아웃 + 하단 고정 내비
export function MobileShell({ children }: MobileShellProps) {
  return (
    <div className="mx-auto min-h-dvh max-w-md">
      {/* 하단 내비(h-16)에 콘텐츠가 가려지지 않도록 아래 여백을 둔다 */}
      <main className="px-4 pb-20">{children}</main>
      <Suspense fallback={<BottomNavLinks activeHref={null} />}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
