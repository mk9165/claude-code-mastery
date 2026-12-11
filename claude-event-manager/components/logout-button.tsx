"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** Supabase 세션을 끊고 redirectTo로 이동한다 (F010) */
export function useLogout(redirectTo = "/") {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function logout() {
    setIsLoading(true);
    const { error } = await createClient().auth.signOut();
    if (error) {
      toast.error("로그아웃하지 못했어요");
      setIsLoading(false);
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  return { logout, isLoading };
}

// 로그아웃 버튼 (F010). 로그아웃 후 redirectTo(기본: 홈)로 이동한다.
export function LogoutButton({
  className,
  redirectTo,
  label = "로그아웃",
}: {
  className?: string;
  redirectTo?: string;
  label?: string;
}) {
  const { logout, isLoading } = useLogout(redirectTo);

  return (
    <Button
      variant="outline"
      size="lg"
      className={cn("w-full text-destructive", className)}
      onClick={logout}
      disabled={isLoading}
    >
      <LogOut />
      {isLoading ? "로그아웃 중..." : label}
    </Button>
  );
}
