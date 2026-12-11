import { redirect } from "next/navigation";

// /admin 진입 시 대시보드 메인으로 보낸다
export default function AdminIndexPage() {
  redirect("/admin/dashboard");
}
