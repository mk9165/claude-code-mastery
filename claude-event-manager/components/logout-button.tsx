"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

// 로그아웃 버튼 (F010). Supabase 세션을 끊고 홈으로 이동한다.
export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);
    const { error } = await createClient().auth.signOut();
    if (error) {
      toast.error("로그아웃하지 못했어요");
      setIsLoading(false);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <Button
      variant="outline"
      size="lg"
      className={cn("w-full text-destructive", className)}
      onClick={handleLogout}
      disabled={isLoading}
    >
      <LogOut />
      {isLoading ? "로그아웃 중..." : "로그아웃"}
    </Button>
  );
}
