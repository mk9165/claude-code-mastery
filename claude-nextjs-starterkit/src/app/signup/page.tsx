import type { Metadata } from "next";

import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "회원가입",
  description: "이메일과 비밀번호로 새 계정을 만듭니다.",
};

export default function SignupPage() {
  return (
    <div className="flex items-center justify-center px-4 py-12 sm:py-20">
      <SignupForm />
    </div>
  );
}
