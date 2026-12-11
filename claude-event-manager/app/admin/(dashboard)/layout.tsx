import { AdminShell } from "@/components/layout/admin-shell";

// 관리자 데스크톱 영역 레이아웃 (사이드바 포함). /admin/login은 이 그룹 밖에 있어 사이드바가 없다.
export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
