"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { deleteEventAsAdmin, deleteUserAsAdmin } from "@/lib/actions/admin";

type DeleteRowButtonProps = {
  kind: "event" | "user";
  id: string;
  /** 다이얼로그에 표시할 이름 */
  name: string;
  /** 본인 계정 등 삭제할 수 없는 행 */
  disabled?: boolean;
};

const COPY = {
  event: {
    title: "이벤트를 삭제할까요?",
    description: "참여자 목록과 초대 링크도 함께 삭제돼요.",
    done: "이벤트를 삭제했어요",
  },
  user: {
    title: "사용자를 삭제할까요?",
    description: "이 사용자가 주최한 이벤트와 참여 기록도 함께 삭제돼요.",
    done: "사용자를 삭제했어요",
  },
};

// 관리자 테이블 행 삭제 버튼 (F013, F014)
export function DeleteRowButton({
  kind,
  id,
  name,
  disabled = false,
}: DeleteRowButtonProps) {
  const router = useRouter();
  const copy = COPY[kind];

  if (disabled) {
    return (
      <Button
        size="icon"
        variant="ghost"
        disabled
        aria-label={`${name} 삭제 불가`}
        title="본인 계정은 삭제할 수 없어요"
      >
        <Trash2 />
      </Button>
    );
  }

  async function handleDelete() {
    const result =
      kind === "event"
        ? await deleteEventAsAdmin(id)
        : await deleteUserAsAdmin(id);
    if (!result.ok) {
      toast.error(result.error);
      return false;
    }
    toast.success(copy.done);
    router.refresh();
    return true;
  }

  return (
    <ConfirmDialog
      trigger={
        <Button
          size="icon"
          variant="ghost"
          className="text-destructive hover:text-destructive"
          aria-label={`${name} 삭제`}
        >
          <Trash2 />
        </Button>
      }
      title={copy.title}
      description={`"${name}" — ${copy.description} 되돌릴 수 없어요.`}
      confirmLabel="삭제"
      onConfirm={handleDelete}
    />
  );
}
