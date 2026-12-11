import Link from "next/link";
import { Suspense } from "react";

import {
  AdminSidebar,
  AdminSidebarLinks,
} from "@/components/navigation/admin-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { adminNavItems } from "@/lib/navigation";

type AdminShellProps = {
  children: React.ReactNode;
};

// 관리자 영역 공통 셸: 좌측 사이드바(240px) + 상단 바 + 메인 콘텐츠.
// lg 미만에서는 사이드바 대신 상단에 가로 스크롤 메뉴를 보여 준다.
export function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="hidden w-60 shrink-0 border-r bg-sidebar text-sidebar-foreground lg:block">
        <div className="sticky top-0 h-dvh">
          <Suspense fallback={<AdminSidebarLinks activeHref={null} />}>
            <AdminSidebar />
          </Suspense>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-muted">
        <header className="flex h-14 items-center justify-between gap-4 border-b bg-background px-4 lg:justify-end lg:px-6">
          <span className="font-bold lg:hidden">Gather Admin</span>
          <ThemeToggle />
        </header>
        <nav
          aria-label="관리자 메뉴"
          className="flex gap-2 overflow-x-auto border-b bg-background px-4 py-2 lg:hidden"
        >
          {adminNavItems.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="shrink-0 rounded-full border px-3 py-1 text-sm"
            >
              {label}
            </Link>
          ))}
        </nav>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
