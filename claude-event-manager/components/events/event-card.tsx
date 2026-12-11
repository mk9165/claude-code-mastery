import { CalendarDays, MapPin, Users } from "lucide-react";
import Link from "next/link";

import { EventCover } from "@/components/events/event-cover";
import { EventStatusBadge } from "@/components/events/event-status-badge";
import { formatEventDate } from "@/lib/format";
import type { EventCardProps } from "@/types/components";

// 내 이벤트 목록의 이벤트 카드 (F007)
export function EventCard({ event, href }: EventCardProps) {
  return (
    <Link
      href={href}
      className="block rounded-2xl bg-card p-4 text-card-foreground shadow-md transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
    >
      <EventCover src={event.coverImageUrl} seed={event.id} />
      <div className="mt-3 flex items-center gap-2">
        <EventStatusBadge status={event.status} />
        {event.myRole === "host" ? (
          <span className="text-xs font-medium text-primary">주최</span>
        ) : null}
      </div>
      <h3 className="mt-2 line-clamp-2 text-lg font-bold">{event.title}</h3>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0" aria-hidden />
          {formatEventDate(event.eventDate)}
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{event.location}</span>
        </li>
        <li className="flex items-center gap-2">
          <Users className="size-4 shrink-0" aria-hidden />
          {event.participantCount}명 참여
        </li>
      </ul>
    </Link>
  );
}
