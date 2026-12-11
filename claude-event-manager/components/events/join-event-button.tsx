"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { joinEvent } from "@/lib/actions/participation";

// 초대 페이지의 참여하기 버튼 (F004). 참여 후 이벤트 상세로 이동한다.
export function JoinEventButton({ inviteCode }: { inviteCode: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleJoin() {
    startTransition(async () => {
      const result = await joinEvent(inviteCode);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(
        result.data.alreadyJoined
          ? "이미 참여한 이벤트예요"
          : "참여 완료! 곧 만나요",
      );
      router.push(`/events/${result.data.eventId}`);
    });
  }

  return (
    <Button
      size="lg"
      className="w-full"
      onClick={handleJoin}
      disabled={isPending}
    >
      {isPending ? "참여하는 중..." : "참여하기"}
    </Button>
  );
}
