import {
  BarChart3,
  CalendarDays,
  House,
  LayoutDashboard,
  Plus,
  Ticket,
  User,
  Users,
} from "lucide-react";

import type { NavItem } from "@/types/components";

/** 주최자·참여자 모바일 하단 내비게이션 항목 (PRD 메뉴 구조 기준) */
export const mainNavItems: NavItem[] = [
  { href: "/", label: "홈", icon: House },
  { href: "/events", label: "내 이벤트", icon: CalendarDays },
  { href: "/events/new", label: "새 이벤트", icon: Plus },
  { href: "/profile", label: "프로필", icon: User },
];

/** 관리자 데스크톱 사이드바 항목 */
export const adminNavItems: NavItem[] = [
  { href: "/admin/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/admin/events", label: "이벤트 관리", icon: Ticket },
  { href: "/admin/users", label: "사용자 관리", icon: Users },
  { href: "/admin/analytics", label: "통계 분석", icon: BarChart3 },
];

/**
 * 현재 경로에 해당하는 내비 항목의 href를 반환한다.
 * 정확히 일치하거나 하위 경로인 항목 중 가장 긴 href를 고른다
 * (예: /events/new는 /events보다 /events/new 항목이 우선, /events/abc는 /events).
 */
export function getActiveNavHref(
  pathname: string,
  items: NavItem[],
): string | null {
  const matched = items.filter(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  if (matched.length === 0) return null;
  return matched.reduce((longest, item) =>
    item.href.length > longest.href.length ? item : longest,
  ).href;
}
