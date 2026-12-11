import { Badge } from "@/components/ui/badge";
import { EVENT_STATUS_LABEL } from "@/lib/event-status";
import type { EventStatus } from "@/types/domain";

// shadcn 기본 Badge 변형만 사용한다
const STATUS_VARIANT: Record<EventStatus, "default" | "secondary" | "outline"> =
  {
    upcoming: "default",
    ongoing: "secondary",
    ended: "outline",
  };

type EventStatusBadgeProps = {
  status: EventStatus;
  className?: string;
};

// 이벤트 상태 뱃지 (F008): 예정=default, 진행 중=secondary, 종료=outline
export function EventStatusBadge({ status, className }: EventStatusBadgeProps) {
  return (
    <Badge variant={STATUS_VARIANT[status]} className={className}>
      {EVENT_STATUS_LABEL[status]}
    </Badge>
  );
}
