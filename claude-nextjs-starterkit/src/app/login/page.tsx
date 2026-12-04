import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "로그인",
  description: "이메일과 비밀번호로 계정에 로그인합니다.",
};

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center px-4 py-12 sm:py-20">
      <LoginForm />
    </div>
  );
}
