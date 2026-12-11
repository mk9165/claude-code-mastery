import { UserMinus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate } from "@/lib/format";
import type { ParticipantListProps } from "@/types/components";

// 참여자 목록 (F005). 실시간 갱신은 Phase 3(Supabase Realtime)에서 연결한다.
export function ParticipantList({
  participants,
  canManage,
}: ParticipantListProps) {
  return (
    <ul className="divide-y">
      {participants.map((participant) => (
        <li key={participant.id} className="flex items-center gap-3 py-3">
          <UserAvatar user={participant.user} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 truncate text-sm font-medium">
              {participant.user.name}
              {participant.role === "host" ? (
                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">
                  주최자
                </span>
              ) : null}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDate(participant.joinedAt)} 참여
            </p>
          </div>
          {canManage && participant.role !== "host" ? (
            // 참여자 내보내기는 Phase 3에서 연결한다
            <Button
              variant="ghost"
              size="icon"
              disabled
              aria-label={`${participant.user.name} 내보내기`}
            >
              <UserMinus />
            </Button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
