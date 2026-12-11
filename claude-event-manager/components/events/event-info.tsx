import { CalendarDays, MapPin } from "lucide-react";

import { formatEventDate } from "@/lib/format";
import type { GatherEvent } from "@/types/domain";

type EventInfoProps = {
  event: Pick<GatherEvent, "eventDate" | "location" | "description">;
};

// 이벤트 일시·장소·설명 목록 (F001)
export function EventInfo({ event }: EventInfoProps) {
  return (
    <div className="space-y-3">
      <ul className="space-y-2 text-sm">
        <li className="flex items-center gap-2">
          <CalendarDays className="size-5 shrink-0 text-primary" aria-hidden />
          {formatEventDate(event.eventDate)}
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
          {event.location}
        </li>
      </ul>
      {event.description ? (
        <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
          {event.description}
        </p>
      ) : null}
    </div>
  );
}
