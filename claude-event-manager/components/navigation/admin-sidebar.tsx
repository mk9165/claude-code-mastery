"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useLogout } from "@/components/logout-button";
import { adminNavItems, getActiveNavHref } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type AdminSidebarLinksProps = {
  /** 강조할 메뉴의 href. null이면 강조 없음(Suspense fallback용) */
  activeHref: string | null;
};

// 관리자 사이드바 마크업. 활성 판정 없이 그리기만 한다.
export function AdminSidebarLinks({ activeHref }: AdminSidebarLinksProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-4 text-lg font-bold">
        Gather Admin
      </div>
      <nav aria-label="관리자 메뉴" className="flex-1">
        <ul>
          {adminNavItems.map(({ href, label, icon: Icon }) => {
            const isActive = href === activeHref;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex h-12 items-center gap-3 px-4 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    isActive &&
                      "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <AdminLogoutButton />
    </div>
  );
}

// 사이드바 하단 로그아웃. 로그아웃 후 관리자 로그인 화면으로 이동한다.
function AdminLogoutButton() {
  const { logout, isLoading } = useLogout("/admin/login");
  return (
    <button
      type="button"
      onClick={logout}
      disabled={isLoading}
      className="flex h-12 items-center gap-3 px-4 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground disabled:opacity-50"
    >
      <LogOut className="size-5" aria-hidden />
      {isLoading ? "로그아웃 중..." : "로그아웃"}
    </button>
  );
}

// 현재 경로를 읽어 활성 메뉴를 강조하는 관리자 사이드바.
// cacheComponents에서 usePathname은 suspend할 수 있으므로 Suspense 안에서 렌더한다.
export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <AdminSidebarLinks activeHref={getActiveNavHref(pathname, adminNavItems)} />
  );
}
