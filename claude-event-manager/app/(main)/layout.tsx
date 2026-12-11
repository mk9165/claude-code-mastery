import { MobileShell } from "@/components/layout/mobile-shell";

// 주최자·참여자 모바일 영역 레이아웃
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MobileShell>{children}</MobileShell>;
}
