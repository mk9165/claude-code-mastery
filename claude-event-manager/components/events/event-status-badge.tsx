import { Badge } from "@/components/ui/badge";
import { EVENT_STATUS_LABEL } from "@/lib/event-status";
import { cn } from "@/lib/utils";
import type { EventStatus } from "@/types/domain";

const STATUS_CLASS: Record<EventStatus, string> = {
  upcoming: "bg-primary text-primary-foreground hover:bg-primary",
  ongoing: "bg-highlight text-highlight-foreground hover:bg-highlight",
  ended: "bg-muted text-muted-foreground hover:bg-muted",
};

type EventStatusBadgeProps = {
  status: EventStatus;
  className?: string;
};

// 이벤트 상태 뱃지 (F008): 예정=Emerald, 진행 중=Amber, 종료=회색
export function EventStatusBadge({ status, className }: EventStatusBadgeProps) {
  return (
    <Badge
      className={cn(
        "rounded-full border-transparent shadow-none",
        STATUS_CLASS[status],
        className,
      )}
    >
      {EVENT_STATUS_LABEL[status]}
    </Badge>
  );
}
