"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { getActiveNavHref, mainNavItems } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type BottomNavLinksProps = {
  /** 강조할 항목의 href. null이면 강조 없음(Suspense fallback용) */
  activeHref: string | null;
};

// 하단 고정 내비 바 마크업. 활성 판정 없이 그리기만 한다.
export function BottomNavLinks({ activeHref }: BottomNavLinksProps) {
  return (
    <nav
      aria-label="주 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background"
    >
      <ul className="mx-auto flex h-16 max-w-md">
        {mainNavItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === activeHref;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground",
                  isActive && "font-medium text-primary",
                )}
              >
                <Icon className="size-6" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// 현재 경로를 읽어 활성 탭을 강조하는 하단 내비.
// cacheComponents에서 usePathname은 동적 경로에서 suspend하므로 Suspense 안에서 렌더한다.
export function BottomNav() {
  const pathname = usePathname();
  return (
    <BottomNavLinks activeHref={getActiveNavHref(pathname, mainNavItems)} />
  );
}
