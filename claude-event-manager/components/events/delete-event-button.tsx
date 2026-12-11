"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { deleteEvent } from "@/lib/actions/events";

// 이벤트 삭제 버튼 (F006, 주최자 전용). 확인 후 삭제하고 내 이벤트 목록으로 이동한다.
export function DeleteEventButton({ eventId }: { eventId: string }) {
  const router = useRouter();

  async function handleDelete() {
    const result = await deleteEvent(eventId);
    if (!result.ok) {
      toast.error(result.error);
      return false;
    }
    toast.success("이벤트를 삭제했어요");
    router.push("/events");
    return true;
  }

  return (
    <ConfirmDialog
      trigger={
        <Button variant="outline" size="lg" className="flex-1 text-destructive">
          <Trash2 />
          이벤트 삭제
        </Button>
      }
      title="이벤트를 삭제할까요?"
      description="삭제하면 참여자 목록과 초대 링크도 함께 사라지고 되돌릴 수 없어요."
      confirmLabel="삭제"
      onConfirm={handleDelete}
    />
  );
}
